import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DAYS, DAY_MS, FORFEIT_T, GREEN, LOOP_MS, STARTS, computeNormal, computeScene, drawRoom, drawSky, fitBox, tAt, type View } from '../lib/film';
import { KIND, TIERS, primeAt, tierAt } from '../lib/rates';

/*
 * The homepage: one time-lapse week (~35 s, looping) of the same room run two ways, side by side
 * on one clock (stacked on a phone), following YOU, who lifts at 7 AM every weekday. On the left, a
 * normal gym: every rack taken (red), you wait 30 minutes in line and the waiting adds up over the
 * week. On the right, Slot Strength: your rack is held (green) and you lift the full hour.
 * Paired captions say what each side means for you at the same moment.
 * The DOM lays out the two panels; the canvas draws a shared sky and fits each room into its
 * panel's .room box.
 */

interface HeroProps {
  onClaim: () => void;
  onInvestorClick: () => void;
}

// What each side means for the person lifting, at the same moment.
const CAPS = [
  {
    at: 0,
    a: ['Everyone shows up at once.', 'Before work, every rack is taken and there is a line behind it.'],
    b: ['Your rack is held for you.', 'Book a time in the app. Your rack turns green and waits for you.'],
  },
  {
    at: tAt(0, 6.98),
    a: ['You wait in line.', "You can't tell if a rack is free until you walk in. Today: 30 minutes."],
    b: ['You walk in and lift.', 'No line and no guessing. Zero minutes waiting.'],
  },
  {
    at: tAt(0, 7.5),
    a: ['Half your hour is gone.', 'A rack frees up at 7:30. You get 30 minutes, then it is time for work.'],
    b: ['You get the full hour.', 'The same rack at the same time, every week. Members from $150 a month.'],
  },
  {
    at: tAt(0, 9.1),
    a: ['Quiet at noon. Packed at 5.', 'The crowd follows the clock, and so does the line.'],
    b: ['Any open rack, any hour.', 'See what is open and book it from $9, even at the door. Your phone unlocks it.'],
  },
  {
    at: tAt(1, 11.7),
    a: ['You never know what you will find.', 'Is a rack free? You only find out when you get there.'],
    b: ['Bring your crew.', 'Trainers and small groups book all four racks from $30 an hour.'],
  },
  {
    at: tAt(2, 16.9),
    a: ['After work, it is worse.', 'Every rack, every line, every evening.'],
    b: ["No-shows don't block you.", 'Miss your hour and the rack goes straight back on the app.'],
  },
  {
    at: tAt(3, 15),
    a: ['It adds up.', 'Thirty minutes a day is two and a half hours a week, standing around.'],
    b: ['Never wait for a rack again.', 'Opening in Overland Park, KS. Founding members pick their rack first.'],
  },
];
const RATE = 0.5; // playback speed: the ~15 s week plays in ~31 s, plus a ~4 s hold on Friday
const STILL_T = tAt(0, 7.3); // reduced motion: Monday 7:18 AM, you in line on the left, lifting on the right
const YOU_COL = '#f2c014';
const KEY_A = [{ name: 'Taken', color: '#ff4d45' }, { name: 'Waiting in line', color: '#9aa0aa' }, { name: 'You', color: YOU_COL }];
const KEY_B = [{ name: 'Booked, held for you', color: GREEN }, { name: 'Open to book', color: '#ffffff' }, { name: 'You', color: YOU_COL }];
/** 150 -> "2h 30m", 20 -> "20 min". */
const fmtMins = (m: number) => {
  const r = Math.round(m);
  return r < 60 ? `${r} min` : `${Math.floor(r / 60)}h ${String(r % 60).padStart(2, '0')}m`;
};

const capAt = (t: number) => {
  let i = 0;
  CAPS.forEach((c, k) => { if (t >= c.at) i = k; });
  return i;
};
const fmt = (h: number) => {
  const mins = Math.floor((h * 60) / 5) * 5, hh = Math.floor(mins / 60), mm = mins % 60;
  return `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${hh >= 12 ? 'PM' : 'AM'}`;
};

const Dots: React.FC<{ dotsRef: React.RefObject<HTMLSpanElement | null> }> = ({ dotsRef }) => (
  <span className="dots" ref={dotsRef}>{[0, 1, 2, 3].map((i) => <i key={i} />)}<b /></span>
);

const Hero: React.FC<HeroProps> = ({ onClaim, onInvestorClick }) => {
  const reduced = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const stage = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const roomA = useRef<HTMLDivElement>(null);
  const roomB = useRef<HTMLDivElement>(null);
  const views = useRef<{ a: View; b: View } | null>(null);
  const dayEl = useRef<HTMLElement>(null);
  const timeEl = useRef<HTMLSpanElement>(null);
  const aDots = useRef<HTMLSpanElement>(null);
  const bDots = useRef<HTMLSpanElement>(null);
  const aWait = useRef<HTMLElement>(null);
  const aWeek = useRef<HTMLElement>(null);
  const bRate = useRef<HTMLElement>(null);
  const weekEls = useRef<(HTMLSpanElement | null)[]>([]);
  // ?t=6900 freezes the film at that moment (handy for screenshots and review).
  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const frozen = Number(params?.get('t') ?? NaN);
  const still = reduced || !Number.isNaN(frozen);
  const st = useRef({
    elapsed: Number.isNaN(frozen) ? (reduced ? STILL_T : 0) : frozen, last: 0, raf: 0, visible: true, playing: !still,
    cap: -1, hud: '',
  });
  const [cap, setCap] = useState(reduced ? capAt(STILL_T) : 0);
  const [playing, setPlaying] = useState(!still);
  const [layout, setLayout] = useState<'side' | 'stack'>('side');

  /** Where each room goes: its panel's .room box, in canvas pixels. */
  const measure = useCallback(() => {
    const c = canvas.current, a = roomA.current, b = roomB.current;
    if (!c || !a || !b) return;
    const o = c.getBoundingClientRect();
    const box = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top };
    };
    views.current = { a: fitBox(box(a)), b: fitBox(box(b)) };
  }, []);

  const render = useCallback(() => {
    const s = st.current, c = canvas.current, ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const t = s.elapsed % LOOP_MS, dpr = window.devicePixelRatio || 1;
    const W = c.clientWidth, H = c.clientHeight;
    if (!views.current) measure();
    const v = views.current;
    if (!v) return;
    const slot = computeScene(t), normal = computeNormal(t);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawSky(ctx, slot.clock.hour, W, H);
    drawRoom(ctx, normal, v.a, s.elapsed);
    drawRoom(ctx, slot, v.b, s.elapsed);

    const h = slot.clock.hour, prime = primeAt(h), tier = TIERS[tierAt(h)];
    const rate = prime ? `${prime.name} · members first` : `${tier.name} · $${tier.rack}/hr`;
    const wait = normal.wait ?? 0;
    const week = fmtMins(normal.waitedWeek ?? 0);
    const hud = `${slot.clock.day}|${fmt(h)}|${rate}|${slot.inside}|${normal.inside}|${wait}|${week}`;
    if (hud !== s.hud) {
      s.hud = hud;
      if (dayEl.current) dayEl.current.textContent = DAYS[slot.clock.day];
      if (timeEl.current) timeEl.current.textContent = fmt(h);
      if (bRate.current) {
        bRate.current.textContent = rate;
        bRate.current.style.setProperty('--wc', prime ? KIND.member.color : KIND.app.color);
      }
      if (aWait.current) {
        aWait.current.textContent = wait > 0 ? `~${wait} min` : '0 min';
        aWait.current.classList.toggle('bad', wait > 0);
      }
      if (aWeek.current) {
        aWeek.current.textContent = week;
        aWeek.current.classList.toggle('bad', (normal.waitedWeek ?? 0) > 0);
      }
      ([[aDots, normal.inside], [bDots, slot.inside]] as const).forEach(([ref, n]) => {
        const el = ref.current;
        if (!el) return;
        el.querySelectorAll('i').forEach((d, i) => d.classList.toggle('on', i < n));
        el.classList.toggle('over', n > 4);
        const b = el.querySelector('b');
        if (b) b.textContent = n > 4 ? `+${n - 4}` : '';
      });
    }
    weekEls.current.forEach((el, d) => {
      if (!el) return;
      const fill = Math.max(0, Math.min(1, (Math.min(t, STARTS[4] + DAY_MS[4]) - STARTS[d]) / DAY_MS[d]));
      el.style.transform = `scaleX(${fill.toFixed(3)})`;
      el.parentElement?.parentElement?.classList.toggle('miss', d === 2 && t >= FORFEIT_T);
    });
    const ci = capAt(t);
    if ((!reduced || s.playing) && ci !== s.cap) {
      s.cap = ci;
      setCap(ci);
    }
  }, [reduced, measure]);

  const loop = useCallback((now: number) => {
    const s = st.current;
    s.raf = 0;
    if (s.playing) s.elapsed += Math.min(100, now - s.last) * RATE;
    s.last = now;
    render();
    if (s.playing && s.visible && !document.hidden) s.raf = requestAnimationFrame(loop);
  }, [render]);

  const kick = useCallback(() => {
    const s = st.current;
    if (!s.raf && s.playing && s.visible && !document.hidden) {
      s.last = performance.now();
      s.raf = requestAnimationFrame(loop);
    }
  }, [loop]);

  useEffect(() => {
    const el = stage.current, c = canvas.current;
    if (!el || !c) return;
    const s = st.current;
    const ro = new ResizeObserver(() => {
      const dpr = window.devicePixelRatio || 1;
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
      setLayout(c.clientWidth / c.clientHeight > 1.05 ? 'side' : 'stack');
      measure();
      render();
    });
    ro.observe(el);
    if (roomA.current) ro.observe(roomA.current);
    if (roomB.current) ro.observe(roomB.current);
    const io = new IntersectionObserver(([e]) => {
      s.visible = e.isIntersecting;
      kick();
    });
    io.observe(el);
    const onVis = () => kick();
    document.addEventListener('visibilitychange', onVis);
    // Redraw once the condensed face is ready so canvas labels use it.
    document.fonts?.ready.then(() => { measure(); render(); });
    kick();
    return () => {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, [kick, render, measure]);

  const toggle = () => {
    const s = st.current;
    s.playing = !s.playing;
    setPlaying(s.playing);
    if (s.playing) kick();
  };

  const c = CAPS[cap];
  return (
    <section className="film cmp" id="top" ref={stage} data-layout={layout}>
      <h1 className="sr">Slot Strength: book a squat rack by the hour or the month in Overland Park, Kansas</h1>
      <canvas
        ref={canvas}
        className="film-cv"
        role="img"
        aria-label="A time-lapse of one weekday week in the same four-rack room, shown two ways side by side, following you as you lift at 7 AM each day. On the left, a normal gym: before and after work over twenty people crowd in and every rack is taken, marked red, with a line behind it. You wait 30 minutes in line, get only half your hour, and by Friday you have waited two and a half hours. On the right, Slot Strength: your rack is held for you in green before you arrive, you walk in and lift the full hour, and there is never more than one person per rack. Free racks are marked open to book, a trainer's group books the whole pod on Tuesday, and on Wednesday a no-show's rack goes straight back on the app."
      />

      <div className="cmp-clock" aria-hidden="true">
        <b ref={dayEl}>Mon</b>
        <span ref={timeEl}>5:00 AM</span>
      </div>

      <div className="panes">
        <div className="pane a">
          <div className="pane-h">
            <p className="cchip"><i />A normal gym</p>
            <dl className="cstats">
              <div><dt>Inside</dt><dd><Dots dotsRef={aDots} /></dd></div>
              <div><dt>Wait now</dt><dd ref={aWait}>0 min</dd></div>
              <div className="wk"><dt>Waited this week</dt><dd ref={aWeek}>0 min</dd></div>
            </dl>
            <em className="rate" style={{ ['--wc' as string]: '#9aa0aa' }}>First come, first served</em>
          </div>
          <div className="room" ref={roomA} />
          <div className="cap">
            <p className="cap-main" key={`am${cap}`}>{c.a[0]}</p>
            <p className="cap-sub" key={`as${cap}`}>{c.a[1]}</p>
          </div>
          <div className="pane-f">
            <ul className="flegend">
              {KEY_A.map((k) => <li key={k.name} style={{ ['--wc' as string]: k.color }}>{k.name}</li>)}
            </ul>
          </div>
        </div>

        <div className="pane b">
          <div className="pane-h">
            <p className="cchip"><i />Slot Strength</p>
            <dl className="cstats">
              <div><dt>Inside</dt><dd><Dots dotsRef={bDots} /></dd></div>
              <div><dt>Wait now</dt><dd className="good">0 min</dd></div>
              <div className="wk"><dt>Waited this week</dt><dd className="good">0 min</dd></div>
            </dl>
            <em className="rate" ref={bRate} />
          </div>
          <div className="room" ref={roomB} />
          <div className="cap">
            <p className="cap-main" key={`bm${cap}`}>{c.b[0]}</p>
            <p className="cap-sub" key={`bs${cap}`}>{c.b[1]}</p>
          </div>
          <div className="pane-f">
            <ul className="flegend">
              {KEY_B.map((k) => <li key={k.name} style={{ ['--wc' as string]: k.color }}>{k.name}</li>)}
            </ul>
          </div>
        </div>
      </div>

      <div className="cmp-foot">
        <div className="weekbar" aria-hidden="true">
          {DAYS.map((d, i) => (
            <span className="wd" key={d}>
              <i><b ref={(el) => { weekEls.current[i] = el; }} /></i>
              {d}
            </span>
          ))}
        </div>
        <div className="film-cta">
          <button className="btn yel" type="button" onClick={onClaim}>Book your rack</button>
          <button className="btn ghost light" type="button" onClick={onInvestorClick}>Investors</button>
          <button className="tool playbtn" type="button" onClick={toggle} aria-label={playing ? 'Pause animation' : 'Play animation'}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              {playing ? <path d="M3 2h3v10H3zM8 2h3v10H8z" fill="currentColor" /> : <path d="M3 1.5l9 5.5-9 5.5z" fill="currentColor" />}
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
