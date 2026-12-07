import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { DAYS, DAY_NAMES, type Demand } from '../lib/board';
import {
  DIVE_ZOOM,
  LOOP_START,
  ROOM_ASPECT,
  T_CLOSE,
  clockText,
  computeRoom,
  diveFor,
  drawRoom,
  fit,
  pickRack,
  rateAt,
  zoomed,
  type RoomView,
  type Scene,
  type Spot,
} from '../lib/room';

/*
 * The gym floor beside the board, playing the same sample day as a time-lapse. The board is its
 * scrubber: hover an hour and the floor shows it, tap a rack and the floor plays you walking in.
 * Click a rack on the floor and the board books or explains it. The camera dives in while you
 * unlock the door and walk to your rack.
 */

export interface RoomHandle {
  /** Jump to `h` and play from there (or hold still there, with play = false). */
  cue: (h: number, play?: boolean) => void;
  /** Preview hour `h` (easing there and pausing), outlining rack `r` if given. */
  scrub: (h: number, r?: number) => void;
  /** Stop previewing and play on from wherever the preview left the clock. */
  release: () => void;
  /** Creep for `ms` (the opening beat, before anyone has booked). */
  hold: (ms: number) => void;
  /** Whether the day is playing (false once someone pressed pause or a cue held it). */
  isPlaying: () => boolean;
}

interface Props {
  day: number;
  view: RoomView;
  yours: Spot | null;
  focus: Spot | null;
  start: number;
  /** The investor view's stress test: how busy the app's hours are. */
  demand?: Demand;
  onTime?: (t: number) => void;
  onPickRack?: (r: number, t: number) => void;
}

const HOLD_MS = 1600; // rest at closing time before the day starts over
const CREEP = 0.012; // clock hours per second during the opening beat
const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The line beside the clock. `short` on a phone, where it shares a row with the clock. */
const statFor = (sc: Scene, short = false) => {
  if (sc.view === 'normal') return sc.wait ? `${sc.inside} ${short ? 'inside' : 'in the gym'} · ~${sc.wait} min wait` : `${sc.inside} ${short ? 'inside' : 'in the gym'} · no line yet`;
  if (sc.view === 'investor') return short ? `$${sc.sold} app · ${sc.prepaidHours} prepaid` : `$${sc.sold} app & pods so far · ${sc.prepaidHours} prepaid hrs`;
  return short ? `${sc.lifting} of 12 in use · 0 waiting` : `${sc.lifting} of 12 racks in use · 0 waiting`;
};

const LiveRoom = forwardRef<RoomHandle, Props>(({ day, view, yours, focus, start, demand = 'plan', onTime, onPickRack }, ref) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const clockRef = useRef<HTMLElement>(null);
  const statRef = useRef<HTMLSpanElement>(null);
  const [playing, setPlaying] = useState(() => !reduceMotion());
  const tRef = useRef(start);
  // hoverR: the rack the board points at. canvasR: the rack under the mouse on the floor itself.
  const ctl = useRef({ hold: 0, creepUntil: 0, scrub: null as number | null, hoverR: -1, canvasR: -1, vp: fit(1, 1) });
  const live = useRef({ day, view, yours, focus, demand, playing, onTime, onPickRack });
  live.current = { day, view, yours, focus, demand, playing, onTime, onPickRack };

  useImperativeHandle(ref, () => ({
    cue: (h, play = true) => {
      tRef.current = h;
      Object.assign(ctl.current, { hold: 0, scrub: null, hoverR: -1, creepUntil: 0 });
      if (!play) setPlaying(false);
      else if (!reduceMotion()) setPlaying(true);
    },
    scrub: (h, r = -1) => {
      Object.assign(ctl.current, { scrub: h, hoverR: r, creepUntil: 0 });
    },
    release: () => {
      if (ctl.current.scrub == null) return;
      Object.assign(ctl.current, { scrub: null, hoverR: -1 });
    },
    hold: (ms) => {
      ctl.current.creepUntil = performance.now() + ms;
    },
    isPlaying: () => live.current.playing,
  }), []);

  useEffect(() => {
    const canvas = canvasRef.current!, wrap = wrapRef.current!, ctx = canvas.getContext('2d')!;
    const still = reduceMotion();
    let raf = 0, last = 0, onScreen = true, base = fit(1, 1), w = 0, h = 0, said = '', shown = '', hour = '';
    let zoom = 1, fx = 0, fy = 0;

    const size = () => {
      w = wrap.clientWidth;
      h = Math.round(w / ROOM_ASPECT);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.style.height = `${h}px`;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      base = fit(w, h);
    };

    const frame = (now: number) => {
      const dt = last ? Math.min(0.25, (now - last) / 1000) : 0;
      last = now;
      const L = live.current, c = ctl.current;
      if (c.scrub != null) {
        // Ease toward the hour the board points at.
        tRef.current += (c.scrub - tRef.current) * (1 - Math.exp(-dt * 9));
      } else if (L.playing) {
        if (tRef.current >= T_CLOSE) {
          c.hold += dt * 1000;
          if (c.hold > HOLD_MS) {
            tRef.current = LOOP_START;
            c.hold = 0;
          }
        } else {
          const creeping = now < c.creepUntil && !L.yours;
          const rate = creeping ? CREEP : rateAt(L.day, tRef.current, L.yours?.h ?? null);
          tRef.current = Math.min(T_CLOSE, tRef.current + dt * rate);
        }
      }
      const t = tRef.current, tc = Math.min(t, T_CLOSE - 1e-4);
      const pointed = c.hoverR >= 0 ? c.hoverR : c.canvasR;
      const dive = still ? null : diveFor(tc, L.view, L.yours);
      // Whatever the pointer is on wins over a rack tapped earlier, and a tapped rack never labels
      // your walk-in or the closed room.
      const inHour = !!L.focus && tc >= L.focus.h - 0.25 && tc < L.focus.h + 1;
      const focusSpot = pointed >= 0 ? { r: pointed, h: Math.floor(tc) } : t >= T_CLOSE || dive || !inHour ? null : L.focus;
      const sc = computeRoom(L.day, tc, L.view, L.yours, focusSpot, L.demand);

      // The camera: dive toward the door and your rack while you walk in, then pull back out.
      if (dive) {
        if (zoom <= 1.01) [fx, fy] = [dive.x, dive.y];
        else {
          fx += (dive.x - fx) * (1 - Math.exp(-dt * 4));
          fy += (dive.y - fy) * (1 - Math.exp(-dt * 4));
        }
      }
      zoom += ((dive ? DIVE_ZOOM : 1) - zoom) * (1 - Math.exp(-dt * (dive ? 2.6 : 3.2)));
      if (Math.abs(zoom - 1) < 0.002) zoom = 1;
      const vp = zoomed(base, zoom, fx, fy, w, h);
      c.vp = vp;

      ctx.clearRect(0, 0, w, h);
      drawRoom(ctx, sc, vp, still ? 0 : now, w < 480);

      const clock = `${DAYS[L.day]} ${t >= T_CLOSE ? 'closed' : clockText(t)}`, stat = statFor(sc, w < 480);
      if (clockRef.current && clock !== shown) clockRef.current.textContent = shown = clock;
      if (statRef.current && statRef.current.textContent !== stat) statRef.current.textContent = stat;
      if (`${Math.floor(t)}${L.view}${L.day}${L.demand}` !== hour) {
        hour = `${Math.floor(t)}${L.view}${L.day}${L.demand}`;
        const text = `${DAY_NAMES[L.day]}, ${clockText(Math.min(t, T_CLOSE))}: ${statFor(sc)}`;
        if (text !== said) canvas.setAttribute('aria-label', (said = text));
      }
      L.onTime?.(t);
      raf = onScreen && !document.hidden ? requestAnimationFrame(frame) : 0;
    };
    const run = () => {
      if (raf || !onScreen || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };

    size();
    const ro = new ResizeObserver(() => {
      size();
      run();
    });
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      run();
    });
    io.observe(wrap);
    const vis = () => run();
    document.addEventListener('visibilitychange', vis);
    run();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', vis);
    };
  }, []);

  const rackAt = (e: React.PointerEvent | React.MouseEvent) => {
    const b = canvasRef.current!.getBoundingClientRect();
    return pickRack(ctl.current.vp, e.clientX - b.left, e.clientY - b.top);
  };

  return (
    <div className="lr-box">
      <div className="lr-hud">
        <button
          type="button"
          className="lr-play"
          aria-label={playing ? 'Pause the day' : 'Play the day'}
          onClick={() => {
            ctl.current.scrub = null; // play always plays, even mid-preview
            ctl.current.hoverR = -1;
            setPlaying((p) => !p);
          }}
        >
          {playing ? (
            <svg width="12" height="14" viewBox="0 0 14 16" aria-hidden="true"><path d="M1 1h4v14H1zM9 1h4v14H9z" fill="currentColor" /></svg>
          ) : (
            <svg width="12" height="14" viewBox="0 0 14 16" aria-hidden="true"><path d="M1 1l12 7-12 7z" fill="currentColor" /></svg>
          )}
        </button>
        <b ref={clockRef} aria-hidden="true" />
        <span ref={statRef} aria-hidden="true" />
      </div>
      <div className="lr" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`${DAY_NAMES[day]} at Slot Strength`}
          onPointerMove={(e) => {
            if (e.pointerType !== 'mouse') return;
            const r = tRef.current >= T_CLOSE ? -1 : rackAt(e);
            ctl.current.canvasR = r; // outline the rack under the mouse, with its hour
            e.currentTarget.style.cursor = r >= 0 ? 'pointer' : '';
          }}
          onPointerLeave={() => {
            ctl.current.canvasR = -1;
          }}
          onClick={(e) => {
            if (tRef.current >= T_CLOSE) return; // closed: nothing to book
            const r = rackAt(e);
            if (r >= 0) live.current.onPickRack?.(r, tRef.current);
          }}
        />
      </div>
      {view === 'investor' && (
        <p className="lr-key">
          <i className="rent" aria-hidden="true" />
          <span>
            <b>Rent line: each rack's share of a day's rent.</b> Each column is what that rack has earned so far today,
            in the board's colors.
          </span>
        </p>
      )}
    </div>
  );
});

LiveRoom.displayName = 'LiveRoom';
export default LiveRoom;
