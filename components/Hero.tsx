import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FunnelPath, FunnelPreset } from './Funnel';
import { PRIME, TIERS, TRAINER, fmtHour } from '../lib/rates';
import { LOOP_START, T_CLOSE, T_OPEN, YOU_WALK } from '../lib/room';
import LiveRoom, { type RoomHandle } from './LiveRoom';
import {
  DAYS,
  DAY_NAMES,
  DEMAND,
  HOURS,
  PODS,
  POD_BOOKINGS,
  RACKS,
  RACKS_PER_POD,
  RACK_HOURS,
  clock,
  dayBoard,
  dayStats,
  isWeekend,
  memberWindowAt,
  normalAt,
  normalTaken,
  openAt,
  planFor,
  podName,
  podOf,
  podsFor,
  rackName,
  shortHour,
  suggestFor,
  timesFor,
  type Cell,
  type Demand,
} from '../lib/board';

/*
 * The homepage: the live board. One sample day of the whole gym, 12 racks in 3 pods from 5 AM to
 * 10 PM. Tap an open rack and it's yours: it turns green and a pass shows when the door opens.
 * Two other views run the same day as a normal first-come gym, and show what the day earns.
 * Beside the board, the gym floor plays the same day as a time-lapse (LiveRoom). The board's line
 * marks its clock, hovering the board scrubs it, and clicking a rack on the floor books it.
 * On a phone the board turns on its side: hours run down, racks run across.
 */

type View = 'slot' | 'normal' | 'investor';
type Pick = { d: number; r: number; h: number };

const VIEWS: { id: View; label: string }[] = [
  { id: 'slot', label: 'Slot Strength' },
  { id: 'normal', label: 'A normal gym' },
  { id: 'investor', label: 'Investor view' },
];

const INVESTOR_CUE = 16.9; // 4:54 PM
const DEMAND_CUE = 21.5; // 9:30 PM: every hour's money is in and the room is still open
const DEMO_GLIDE_MS = 1300; // the example cursor starts gliding, and taps about 1.2 s later
const OPENING_MS = 3200; // the floor creeps through the minutes before 7 AM while the example plays
const hi = (h: number) => h - HOURS[0];
const lastH = HOURS[HOURS.length - 1];
const same = (a: Pick | null, d: number, r: number, h: number) => !!a && a.d === d && a.r === r && a.h === h;

const useNarrow = () => {
  const q = '(max-width: 720px)';
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setNarrow(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return narrow;
};

const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface HeroProps {
  onPick: (path: FunnelPath, preset?: FunnelPreset) => void;
}

const Hero: React.FC<HeroProps> = ({ onPick }) => {
  const narrow = useNarrow();
  const [day, setDay] = useState(1);
  const [view, setView] = useState<View>('slot');
  const [demand, setDemand] = useState<Demand>('plan'); // the investor view's stress test
  const dm: Demand = view === 'investor' ? demand : 'plan';
  const viewRef = useRef(view);
  viewRef.current = view;
  const [claim, setClaim] = useState<Pick | null>(null);
  const [inspect, setInspect] = useState<Pick | null>(null); // a taken cell someone tapped
  const [focus, setFocus] = useState(() => suggestFor(1));
  const [demo, setDemo] = useState<{ x: number; y: number; tap: boolean } | null>(null);
  const [said, setSaid] = useState('');
  const [toast, setToast] = useState<{ text: string; n: number } | null>(null); // a visible note under the board
  const endToast = useCallback(() => {
    setToast(null);
    setInspect((i) => (viewRef.current === 'investor' ? null : i));
  }, []);
  const room = useRef<RoomHandle>(null);
  const tNow = useRef(suggestFor(1).h - 0.22);
  const [start] = useState(tNow.current);
  const cueTo = useCallback((h: number, play = true) => room.current?.cue(h, play), []);
  // Jump the floor to an hour unless it is already showing it (or about to).
  const show = useCallback((h: number, from: number, to: number, at: number) => {
    if (tNow.current < h + from || tNow.current > h + to) cueTo(h + at);
  }, [cueTo]);
  const touched = useRef(false);
  const hoverLock = useRef(false); // after a tap, hovering doesn't scrub until the pointer leaves the board
  const gridRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  // On a phone the sticky one-line pass steps aside once the full pass below the board is on screen.
  const [dockSeen, setDockSeen] = useState(false);
  useEffect(() => {
    if (!narrow || !dockRef.current) return;
    const io = new IntersectionObserver(([e]) => setDockSeen(e.isIntersecting), { threshold: 0.25 });
    io.observe(dockRef.current);
    return () => io.disconnect();
  }, [narrow]);
  const cellRefs = useRef(new Map<string, HTMLButtonElement>());

  const cells = useMemo(() => dayBoard(day, dm), [day, dm]);
  const sug = suggestFor(day);
  const yoursHere = claim && claim.d === day && view !== 'investor' ? { r: claim.r, i: hi(claim.h) } : null; // the investor view never counts your claim
  const stats = useMemo(() => dayStats(cells, yoursHere), [cells, yoursHere?.r, yoursHere?.i]); // eslint-disable-line react-hooks/exhaustive-deps

  const doClaim = useCallback((p: Pick, auto = false) => {
    setClaim(p);
    setInspect(null);
    setSaid(`${rackName(p.r)}, ${DAY_NAMES[p.d]} ${fmtHour(p.h)}, is yours${auto ? ' (example)' : ''}.`);
    show(p.h, -1.5, -YOU_WALK - 0.012, -0.18); // watch yourself unlock the door at :55 and walk in
  }, [show]);

  // The opening beat: the floor creeps through 6:47 while, if nobody has touched the board, a cursor
  // glides to the suggested rack and taps it. Only when that whole cell is on screen.
  useEffect(() => {
    if (reduceMotion()) return;
    room.current?.hold(OPENING_MS);
    const timers: ReturnType<typeof setTimeout>[] = [];
    timers.push(setTimeout(() => {
      const grid = gridRef.current, el = cellRefs.current.get(`${sug.r}-${sug.h}`);
      if (!grid || !el || touched.current || view !== 'slot') return;
      const g = grid.getBoundingClientRect(), c = el.getBoundingClientRect();
      if (c.top < 40 || c.bottom > window.innerHeight || c.left < 0 || c.right > window.innerWidth) return;
      setDemo({ x: g.width + 30, y: g.height + 30, tap: false });
      const tx = c.left - g.left + c.width * 0.55, ty = c.top - g.top + c.height * 0.6;
      timers.push(setTimeout(() => setDemo({ x: tx, y: ty, tap: false }), 60));
      timers.push(setTimeout(() => setDemo({ x: tx, y: ty, tap: true }), 1200));
      timers.push(setTimeout(() => {
        if (!touched.current) doClaim({ d: day, ...sug }, true);
      }, 1350));
      timers.push(setTimeout(() => setDemo(null), 2100));
    }, DEMO_GLIDE_MS));
    return () => timers.forEach(clearTimeout);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const touch = () => {
    touched.current = true;
    setDemo(null);
  };

  const pickDay = (d: number) => {
    touch();
    setToast(null);
    setDay(d);
    setInspect(null);
    setFocus(suggestFor(d));
    cueTo(LOOP_START);
  };

  const pickView = (v: View) => {
    touch();
    setToast(null);
    setView(v);
    setInspect(null);
    if (v === 'normal') {
      const y = claim && claim.d === day ? claim : sug;
      show(y.h, -0.3, 0.9, -0.15); // the rush, and you in line
    } else if (v === 'investor') {
      if (room.current && !room.current.isPlaying()) cueTo(DEMAND_CUE, false); // paused: the whole day, held
      else if (tNow.current < INVESTOR_CUE - 0.4) cueTo(INVESTOR_CUE); // most of the day's money is in, and Sunset is coming
    } else if (tNow.current >= T_CLOSE - 0.05 || tNow.current < 6.5) {
      // Back to Slot Strength in a dark, empty room: go to your rack's walk-in (or the morning).
      const y = claim && claim.d === day ? claim : null;
      cueTo(y ? y.h - 0.18 : sug.h - 0.22);
    }
  };

  const tap = (r: number, h: number, fromFloor = false) => {
    touch();
    if (!fromFloor) hoverLock.current = true;
    setFocus({ r, h });
    const c = cells[r][hi(h)];
    if (view === 'investor') cueTo(h + 0.3, false); // hold the floor on that hour while the note is up
    else if (view !== 'slot' || c.kind !== 'open') show(h, -0.15, 0.9, 0.3);
    if (view === 'normal') return setInspect({ d: day, r, h });
    if (view === 'investor') {
      setInspect({ d: day, r, h });
      const text = investorNote(c, r, h, dm);
      setSaid(text);
      return setToast({ text, n: Date.now() });
    }
    if (c.kind === 'open') {
      if (same(claim, day, r, h)) {
        setClaim(null);
        setSaid(`${rackName(r)} released.`);
      } else doClaim({ d: day, r, h });
    } else setInspect({ d: day, r, h });
  };

  // The board is the floor's scrubber: hover (or keyboard-focus) an hour and the floor shows it.
  const preview = (h: number, r?: number) => {
    if (!hoverLock.current) room.current?.scrub(h + 0.3, r);
  };

  // Arrow keys move around the board; the board is one tab stop.
  const onKey = (e: React.KeyboardEvent) => {
    const step: Record<string, [number, number]> = narrow
      ? { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }
      : { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    const s = step[e.key];
    if (!s) return;
    e.preventDefault();
    touch();
    hoverLock.current = false;
    const r = Math.min(RACKS - 1, Math.max(0, focus.r + s[0]));
    const h = Math.min(lastH, Math.max(HOURS[0], focus.h + s[1]));
    setFocus({ r, h });
    cellRefs.current.get(`${r}-${h}`)?.focus();
  };

  // Grid placement. Wide: hours across, racks down. Narrow: hours down, racks across.
  // A thin spacer track sits between pods, so rack r is on track r + its pod number.
  const rt = (r: number) => r + podOf(r);
  const at = (r: number, h: number): React.CSSProperties =>
    narrow ? { gridColumn: 2 + rt(r), gridRow: 3 + hi(h) } : { gridColumn: 2 + hi(h), gridRow: 4 + rt(r) };
  const podSpan = (p: number) => `${(narrow ? 2 : 4) + p * (RACKS_PER_POD + 1)} / span ${RACKS_PER_POD}`;
  const RACK_END = (narrow ? 2 : 4) + RACKS + PODS.length - 1; // first track after the racks
  const XCOL = RACK_END; // narrow: the extra column

  const pods = podsFor(day, dm);
  const lastI = HOURS.length - 1;
  const claimHere = claim && claim.d === day ? { r: claim.r, h: claim.h } : null;
  const roomYours = view === 'normal' ? claimHere ?? { r: sug.r, h: sug.h } : view === 'investor' ? null : claimHere;
  const pickDemand = (d: Demand) => {
    touch();
    setDemand(d);
    setInspect(null);
    setToast(null);
    cueTo(DEMAND_CUE, false); // hold the whole day's columns still, so the three levels compare like for like
  };
  const demandSwitch = <DemandSwitch demand={demand} onDemand={pickDemand} />;

  return (
    <section className="board-hero" id="top" aria-labelledby="hero-h" data-view={view}>
      <div className="wrap">
        <header className="bh-head">
          <h1 id="hero-h">
            <span>Your own rack, by the hour.</span>
            <span className="g">Zero wait.</span>
          </h1>
          <div className="bh-side">
            <div className="views" role="radiogroup" aria-label="View">
              {VIEWS.map((v) => (
                <button key={v.id} type="button" role="radio" aria-checked={view === v.id} className={`vbtn ${v.id}`} onClick={() => pickView(v.id)}>
                  {v.label}
                </button>
              ))}
            </div>
            <p className="bh-sub">
              An unstaffed strength gym in Overland Park, KS: 12 racks, 5 AM to 10 PM, from ${TIERS.offpeak.rack} an hour. Members keep the same rack
              every week, and your phone opens the door.
            </p>
          </div>
        </header>

        <div className="bh-main">
          <div className="lr-col">
          {narrow && view === 'investor' && <div className="demand-top">{demandSwitch}</div>}
          <LiveRoom
            ref={room}
            day={day}
            view={view}
            yours={roomYours}
            focus={inspect && inspect.d === day ? { r: inspect.r, h: inspect.h } : null}
            start={start}
            demand={dm}
            onTime={(t) => {
              tNow.current = t;
              gridRef.current?.style.setProperty('--now', String((Math.min(t, T_CLOSE) - T_OPEN) / (T_CLOSE - T_OPEN)));
            }}
            onPickRack={(r, t) => tap(r, Math.min(lastH, Math.max(HOURS[0], Math.floor(t))), true)}
          />
          </div>

          <div className="bh-board">
            <div className="days" role="tablist" aria-label="Day">
              {DAYS.map((d, i) => (
                <button key={d} role="tab" type="button" aria-selected={i === day} className="dtab" onClick={() => pickDay(i)}>
                  {d}
                </button>
              ))}
            </div>

            <div
              ref={gridRef}
              className={`bd-grid${narrow ? ' v' : ''}`}
              data-view={view}
              role="group"
              aria-label={`${DAY_NAMES[day]} at Slot Strength. Use the arrow keys to move, Enter to book an open rack.`}
              onKeyDown={onKey}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) room.current?.release();
              }}
              onPointerDown={touch}
              onPointerLeave={() => {
                hoverLock.current = false;
                room.current?.release();
              }}
            >
              {/* Axis labels */}
              {narrow
                ? PODS.map((p, k) => (
                    <b key={p} className="podh" style={{ gridColumn: podSpan(k), gridRow: 1 }}>
                      Pod {p}
                    </b>
                  ))
                : !isWeekend(day) &&
                  view !== 'normal' &&
                  PRIME.map((w) => (
                    <b key={w.id} className="pband" title={`${w.name} ${w.hours}: held for members`} style={{ gridColumn: `${2 + hi(w.h0)} / span ${w.h1 - w.h0}`, gridRow: 1 }}>
                      {w.name}
                    </b>
                  ))}
              {HOURS.map((h) => (
                <span
                  key={h}
                  className={`hh${view !== 'normal' && memberWindowAt(day, h) ? ' prime' : ''}`}
                  style={narrow ? { gridColumn: 1, gridRow: 3 + hi(h) } : { gridColumn: 2 + hi(h), gridRow: 2 }}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && preview(h)}
                >
                  {shortHour(h)}
                </span>
              ))}
              {Array.from({ length: RACKS }, (_, r) => (
                <span key={r} className="rl" style={narrow ? { gridColumn: 2 + rt(r), gridRow: 2 } : { gridColumn: 1, gridRow: 4 + rt(r) }}>
                  {!narrow && r % RACKS_PER_POD === 0 && <b>Pod {PODS[podOf(r)]}</b>}
                  {r + 1}
                </span>
              ))}

              {/* The extra line: the wait at a normal gym, or what each hour earns */}
              {view !== 'slot' && (
                <span className="xl" style={narrow ? { gridColumn: XCOL, gridRow: 2 } : { gridColumn: 1, gridRow: 3 }}>
                  {view === 'normal' ? 'Wait' : 'App $'}
                </span>
              )}
              {view !== 'slot' &&
                HOURS.map((h, i) => {
                  const n = normalAt(day, h);
                  const txt = view === 'normal' ? (n.wait ? `${n.wait}m` : '') : stats.byHour[i] ? `$${stats.byHour[i]}` : '';
                  return (
                    <span
                      key={`x${h}`}
                      className={`xc${view === 'normal' && n.wait ? ' bad' : ''}`}
                      style={narrow ? { gridColumn: XCOL, gridRow: 3 + i } : { gridColumn: 2 + i, gridRow: 3 }}
                    >
                      {txt}
                    </span>
                  );
                })}

              {/* The cells */}
              {Array.from({ length: RACKS }, (_, r) =>
                HOURS.map((h, i) => {
                  const c = cells[r][i];
                  const mine = view !== 'investor' && same(claim, day, r, h) && c.kind === 'open';
                  const isSug = !claim && view === 'slot' && r === sug.r && h === sug.h;
                  const taken = view === 'normal' && normalTaken(day, h, r);
                  const info = cellInfo(c, mine, view, taken, narrow);
                  return (
                    <button
                      key={`${r}-${h}`}
                      ref={(el) => {
                        if (el) cellRefs.current.set(`${r}-${h}`, el);
                        else cellRefs.current.delete(`${r}-${h}`);
                      }}
                      type="button"
                      tabIndex={focus.r === r && focus.h === h ? 0 : -1}
                      className={`cell ${info.cls}${isSug ? ' sug' : ''}${same(inspect, day, r, h) ? ' insp' : ''}`}
                      style={at(r, h)}
                      aria-label={`${rackName(r)}, ${podName(r)}, ${fmtHour(h)}: ${info.say}`}
                      aria-pressed={c.kind === 'open' && view !== 'normal' ? mine : undefined}
                      onClick={() => tap(r, h)}
                      onPointerEnter={(e) => e.pointerType === 'mouse' && preview(h, r)}
                      onFocus={(e) => e.currentTarget.matches(':focus-visible') && room.current?.scrub(h + 0.3, r)}
                    >
                      {info.txt}
                      {isSug && !narrow && <em className="tip">Tap to claim</em>}
                    </button>
                  );
                }),
              )}

              {/* Whole-pod bookings: one outline around the pod's four racks */}
              {view !== 'normal' &&
                pods.map((p) => (
                  <i
                    key={`${p.pod}-${p.h}`}
                    className="podbk"
                    aria-hidden="true"
                    title={p.who}
                    style={narrow ? { gridColumn: podSpan(p.pod), gridRow: 3 + hi(p.h) } : { gridColumn: 2 + hi(p.h), gridRow: podSpan(p.pod) }}
                  />
                ))}

              {/* The floor's clock, on the board */}
              <i className="nowline" aria-hidden="true" style={narrow ? { gridColumn: `2 / ${RACK_END}`, gridRow: `3 / ${4 + lastI}` } : { gridColumn: `2 / ${3 + lastI}`, gridRow: `4 / ${RACK_END}` }} />

              {demo && (
                <i className={`ghost${demo.tap ? ' tap' : ''}`} aria-hidden="true" style={{ transform: `translate(${demo.x}px, ${demo.y}px)` }}>
                  <svg width="26" height="30" viewBox="0 0 26 30"><path d="M3 2 L3 24 L9 18.5 L13.5 28 L17.5 26.2 L13 17 L21 17 Z" fill="#fff" stroke="#121315" strokeWidth="2" strokeLinejoin="round" /></svg>
                </i>
              )}
            </div>

            {narrow && view === 'slot' && claim && !dockSeen && <MiniPass claim={claim} onPick={onPick} />}
            <div className="bd-foot">
              <Legend view={view} />
              {toast && (
                <p className="bd-toast" key={toast.n} aria-hidden="true" onAnimationEnd={endToast}>
                  {toast.text}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="dock" ref={dockRef}>
          <Pass
            view={view}
            day={day}
            claim={claim}
            inspect={inspect}
            cells={cells}
            demand={demand}
            demandSwitch={demandSwitch}
            narrow={narrow}
            onBack={() => setInspect(null)}
            onPick={onPick}
            onView={pickView}
          />
        </div>
        <p className="bd-note">{noteFor(view, day, dm)}</p>
        <p className="sr" aria-live="polite">{said}</p>
      </div>
    </section>
  );
};

const NOTES = {
  slot: 'One of seven seeded sample days at steady state, from our mid-case model. Hover the board to scrub the floor; click a rack on the floor or the board to book it. Booking opens to the early-access list first; nothing is charged until we open.',
  normal: 'The same day run as a first-come gym of the same size, with no booking. The crowd is an illustration of the before- and after-work rush, not a measured gym.',
};
function noteFor(view: View, day: number, dm: Demand) {
  if (view !== 'investor') return NOTES[view];
  return `${DAY_NAMES[day]} at ${DEMAND[dm].label.toLowerCase()} demand, one of seven seeded sample days. The meter is the model's steady-state month drawn to scale, underwriting case (no no-show or late-cancel fees), before owner pay; break-even covers every cash cost, not just rent. Columns stack app and pod bookings at posted prices plus members' prepaid hours. Dollar figures come with the model.`;
}

/** What a tapped rack-hour means in the investor view. */
function investorNote(c: Cell, r: number, h: number, dm: Demand) {
  const at = `${rackName(r)} · ${fmtHour(h)}`;
  switch (c.kind) {
    case 'open':
      return `${at}: unsold at ${DEMAND[dm].label.toLowerCase()} demand ($${c.price}). Book it in the Slot Strength view.`;
    case 'booked':
      return `${at}: booked in the app, $${c.price}.`;
    case 'member':
      return `${at}: a member's prepaid hour, covered by the monthly fee.`;
    case 'pod':
      return `${podName(r)} · ${fmtHour(h)}: a trainer has the whole pod, $${c.price} for the hour.`;
  }
}

/** The investor view's stress test: the same week at break-even, plan and busy demand. */
const DemandSwitch: React.FC<{ demand: Demand; onDemand: (d: Demand) => void }> = ({ demand, onDemand }) => (
  <div className="demand" role="radiogroup" aria-label="Hourly demand">
    {(Object.keys(DEMAND) as Demand[]).map((d) => (
      <button key={d} type="button" role="radio" aria-checked={demand === d} onClick={() => onDemand(d)}>
        {DEMAND[d].label} <span>{DEMAND[d].util}%</span>
      </button>
    ))}
  </div>
);

/** Rack-hours booked in the app (pods included) as a share of all rack-hours: the model's measure. */
const appShare = (cells: Cell[][]) => cells.flat().filter((c) => c.kind === 'booked' || c.kind === 'pod').length / RACK_HOURS;
const weekShare = (dm: Demand) => DAYS.reduce((n, _, d) => n + appShare(dayBoard(d, dm)), 0) / DAYS.length;
/** Money in over money out for the model's month, e.g. "1.40". */
const ratioOf = (dm: Demand) => {
  const m = DEMAND[dm].month;
  return ((m.members + m.app) / (m.rent + m.other)).toFixed(2);
};

/** The model's month at a demand level: money in against money out, to scale. Dollar figures come with the model. */
const CashMeter: React.FC<{ demand: Demand; day: number; cells: Cell[][] }> = ({ demand, day, cells }) => {
  const m = DEMAND[demand].month, inn = m.members + m.app, out = m.rent + m.other;
  const max = 26000; // the busiest month's money in, with a little air
  const w = (v: number) => `${(v / max) * 100}%`;
  const say = `A month at ${DEMAND[demand].label.toLowerCase()} demand, to scale: money in is ${ratioOf(demand)} times money out. Members' fees alone cover the rent.`;
  return (
    <div className="meter">
      <div className="mbars" role="img" aria-label={say}>
        <span className="ml">In</span>
        <div className="mbar">
          <i className="m-mem" style={{ width: w(m.members) }} />
          <i className="m-app" style={{ width: w(m.app) }} />
        </div>
        <span className="ml">Out</span>
        <div className="mbar">
          <i className="m-rent" style={{ width: w(m.rent) }} />
          <i className="m-oth" style={{ width: w(m.other) }} />
        </div>
        <i className="m-tick" aria-hidden="true" style={{ left: `calc(var(--ml) + (100% - var(--ml)) * ${m.rent / max})` }} />
      </div>
      <p className="mkey" aria-hidden="true">
        <span><i className="m-mem" />Members</span>
        <span><i className="m-app" />App &amp; pods</span>
        <span><i className="m-rent" />Rent</span>
        <span><i className="m-oth" />Everything else</span>
        <span className="mnote"><i className="m-dash" />Members alone cover the rent</span>
      </p>
      <p className="mcap">
        <b>{DEMAND[demand].util}%</b> of all rack-hours booked in the app. On the board: this week {(weekShare(demand) * 100).toFixed(1)}%, {DAY_NAMES[day]}{' '}
        {(appShare(cells) * 100).toFixed(1)}%.
      </p>
    </div>
  );
};

/** On a phone: your rack as one sticky line over the board. */
const MiniPass: React.FC<{ claim: Pick; onPick: HeroProps['onPick'] }> = ({ claim, onPick }) => {
  const c = dayBoard(claim.d)[claim.r][hi(claim.h)];
  return (
    <div className="minipass" key={`${claim.d}-${claim.r}-${claim.h}`}>
      <p>
        <b>{rackName(claim.r)}</b> · {DAYS[claim.d]} {fmtHour(claim.h)} · ${c.kind === 'open' ? c.price : ''}
      </p>
      <button className="btn yel sm" type="button" onClick={() => onPick('hourly', { times: timesFor(claim.d, claim.h) })}>
        Early access
      </button>
    </div>
  );
};

function cellInfo(c: Cell, mine: boolean, view: View, normalTakenHere: boolean, narrow: boolean) {
  if (view === 'normal') {
    if (mine) return normalTakenHere ? { cls: 'nt mine-n', txt: narrow ? '!' : 'Wait', say: 'taken, you wait' } : { cls: 'nf', txt: '', say: 'free' };
    return normalTakenHere ? { cls: 'nt', txt: '', say: 'taken' } : { cls: 'nf', txt: '', say: 'free' };
  }
  const inv = view === 'investor';
  if (mine) return { cls: 'mine', txt: narrow ? '✓' : inv ? `$${c.kind === 'open' ? c.price : ''}` : 'Yours', say: 'yours' };
  switch (c.kind) {
    case 'open':
      return { cls: `open ${c.tier}`, txt: narrow ? `${c.price}` : `$${c.price}`, say: `open, $${c.price}` };
    case 'booked':
      return { cls: 'bk', txt: inv ? (narrow ? `${c.price}` : `$${c.price}`) : '', say: 'booked' };
    case 'member':
      return { cls: `mem${c.first ? ' first' : ''}`, txt: '', say: 'held for a member' };
    case 'pod':
      return { cls: 'pod', txt: '', say: 'whole pod booked' };
  }
}

const Legend: React.FC<{ view: View }> = ({ view }) => {
  const items =
    view === 'normal'
      ? [
          { k: 'nt', name: 'Taken, first come first served' },
          { k: 'nf', name: 'Free, if you can find it' },
        ]
      : view === 'investor'
      ? [
          { k: 'mem', name: 'Prepaid by members' },
          { k: 'bk', name: 'Booked in the app' },
          { k: 'pod', name: 'Whole pod' },
          { k: 'open', name: 'Unsold' },
        ]
      : [
          { k: 'open', name: 'Open: tap to book' },
          { k: 'mine', name: 'Yours' },
          { k: 'mem', name: 'Member, every week' },
          { k: 'bk', name: 'Booked' },
          { k: 'pod', name: 'Whole pod' },
        ];
  return (
    <ul className="bd-legend">
      {items.map((i) => (
        <li key={i.k}>
          <i className={`sw ${i.k}`} />
          {i.name}
        </li>
      ))}
    </ul>
  );
};

interface PassProps {
  view: View;
  day: number;
  claim: Pick | null;
  inspect: Pick | null;
  cells: Cell[][];
  onPick: HeroProps['onPick'];
  onView: (v: View) => void;
  demand: Demand;
  /** The stress-test switch, shown at the top of the investor pass. */
  demandSwitch: React.ReactNode;
  narrow: boolean;
  /** Close an inspected rack and show your own again. */
  onBack: () => void;
}

const Pass: React.FC<PassProps> = ({ view, day, claim, inspect, cells, demand, demandSwitch, narrow, onPick, onView, onBack }) => {
  if (view === 'investor') {
    const r = ratioOf(demand);
    return (
      <div className="pass inv">
        <div className="ph">
          {demandSwitch}
          <p className="pbig" aria-live="polite">
            {r}× <span>money in vs. out</span>
          </p>
          <p className="psm">{r === '1.00' ? 'Cash break-even: every cost paid, before owner pay' : 'Cash-positive at steady state, before owner pay'}</p>
        </div>
        <CashMeter demand={demand} day={day} cells={cells} />
        <div className="pact">
          <button className="btn yel" type="button" onClick={() => onPick('investor')}>Get the model</button>
          <p className="psm small">Dollar figures, pro forma and the ask.</p>
        </div>
      </div>
    );
  }

  if (view === 'normal') {
    const p = inspect && inspect.d === day ? inspect : claim && claim.d === day ? claim : { d: day, ...suggestFor(day) };
    const n = normalAt(day, p.h), open = openAt(cells, hi(p.h));
    return (
      <div className="pass nrm">
        <div className="ph">
          <p className="pk">A normal gym · {DAY_NAMES[day]} {fmtHour(p.h)}</p>
          <p className="pbig">
            {n.taken} of {RACKS} taken · {n.wait ? <span className="bad">~{n.wait} min wait</span> : <span>no wait</span>}
          </p>
        </div>
        <div className="pb">
          <p className="psm">
            {n.wait
              ? "You can't check before you go and you can't book. You find out at the door."
              : 'Quiet hours sit empty here, and the crowd comes back at 5. Nobody sells this hour.'}
          </p>
          <p className="psm g">
            At Slot Strength at {fmtHour(p.h)}: {open} {open === 1 ? 'rack' : 'racks'} open to book, and a booked rack is held for you.
          </p>
        </div>
        <div className="pact">
          <button className="btn yel" type="button" onClick={() => onView('slot')}>Book it at Slot Strength</button>
        </div>
      </div>
    );
  }

  if (inspect && inspect.d === day) {
    const c = cells[inspect.r][hi(inspect.h)];
    const back = claim && (
      <button className="linkbtn" type="button" onClick={onBack}>
        ← Back to your rack ({rackName(claim.r)}, {fmtHour(claim.h)})
      </button>
    );
    if (c.kind === 'member') {
      const w = PRIME.find((x) => x.id === c.window)!;
      return (
        <div className="pass info">
          <div className="ph">
            <p className="pk">{rackName(inspect.r)} · {w.name} {w.hours}</p>
            <p className="pbig">Held for a member, every week.</p>
          </div>
          <div className="pb">
            <p className="psm">Members keep the same rack at the same time and never have to book. Founding members pick their rack first.</p>
          </div>
          <div className="pact">
            <button className="btn yel" type="button" onClick={() => onPick('founding', { window: w.id, days: isWeekend(day) ? undefined : planFor(day).days })}>
              Hold a {w.name} rack
            </button>
            {back}
          </div>
        </div>
      );
    }
    if (c.kind === 'pod') {
      const pb = POD_BOOKINGS.find((p) => p.day === day && p.h === inspect.h && p.pod === podOf(inspect.r));
      return (
        <div className="pass info">
          <div className="ph">
            <p className="pk">{podName(inspect.r)} · {clock(inspect.h)}–{clock(inspect.h + 1)}</p>
            <p className="pbig">{pb?.who ?? 'A trainer'} has the whole pod.</p>
          </div>
          <div className="pb">
            <p className="psm">Four racks, one booking, ${c.price} for the hour. Trainers can also book single racks at ${TRAINER.rackHour}/hr or a monthly block.</p>
          </div>
          <div className="pact">
            <button className="btn yel" type="button" onClick={() => onPick('trainer')}>Trainer &amp; group access</button>
            {back}
          </div>
        </div>
      );
    }
    if (c.kind === 'booked') {
      return (
        <div className="pass info">
          <div className="ph">
            <p className="pk">{rackName(inspect.r)} · {fmtHour(inspect.h)}</p>
            <p className="pbig">Someone booked this one.</p>
          </div>
          <div className="pb">
            <p className="psm">You can see it before you leave home. Every open rack shows its price: tap one.</p>
          </div>
          {back && <div className="pact">{back}</div>}
        </div>
      );
    }
  }

  if (claim) {
    const c = dayBoard(claim.d)[claim.r][hi(claim.h)];
    const price = c.kind === 'open' ? c.price : 0, tier = c.kind === 'open' ? c.tier : 'offpeak';
    const win = memberWindowAt(claim.d, claim.h), plan = planFor(claim.d);
    return (
      <div className="pass yours" key={`${claim.d}-${claim.r}-${claim.h}`}>
        <div className="ph ticket">
          <p className="pk">Your rack <span className="held">Held</span></p>
          <p className="pbig">
            {rackName(claim.r)} <span>· {podName(claim.r)}</span>
          </p>
          <p className="pwhen">
            {DAY_NAMES[claim.d]} · {clock(claim.h)}–{clock(claim.h + 1)}
          </p>
        </div>
        <div className="pb">
          <p className="pmeta">
            <b>${price}</b> {TIERS[tier].name.toLowerCase()} · Door unlocks {clock(claim.h - 1, 55)} · <b className="g">0 min wait</b>
          </p>
          <p className="psm">Cancel free up to 2 hours before.</p>
        </div>
        <div className="pact">
          <button className="btn yel" type="button" onClick={() => onPick('hourly', { times: timesFor(claim.d, claim.h) })}>
            Get early access to book
          </button>
          {win && (
            <button className="linkbtn" type="button" onClick={() => onPick('founding', { window: win.id, days: plan.days })}>
              Want it every week? {plan.when} at {win.name}: ${plan.price}/mo
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="pass hint">
      <div className="ph">
        <p className="pk">Pick your hour</p>
        <p className="pbig">Tap any open rack to claim it.</p>
      </div>
      <div className="pb">
        <p className="psm">Prices run ${TIERS.offpeak.rack} off-peak to ${TIERS.peak.rack} at peak. Blue racks are held for members, the same rack every week.</p>
      </div>
    </div>
  );
};

export default Hero;
