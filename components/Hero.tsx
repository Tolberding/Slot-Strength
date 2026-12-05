import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DAYS, DAY_MS, FORFEIT_T, LOOP_MS, STARTS, computeNormal, computeScene, drawRoom, drawSky, fitBox, tAt, type View } from '../lib/film';
import { KIND, TIERS, primeAt, tierAt } from '../lib/rates';

/*
 * The homepage: one time-lapse week (~30 s, looping) of the same room run two ways, side by side
 * on one clock (stacked on a phone). On the left, a normal gym: crowds before and after work and a
 * line behind every rack. On the right, Slot Strength: one person per rack, booked in the app.
 * The DOM lays out the two panels; the canvas draws a shared sky and fits each room into its
 * panel's .room box.
 */

interface HeroProps {
  onClaim: () => void;
  onInvestorClick: () => void;
}

const CAPS = [
  { at: 0, main: 'One person per rack.', sub: 'Book a rack in the app and it is yours for the hour. No line, ever.' },
  { at: tAt(0, 6.05), main: 'Members keep prime time.', sub: 'The same rack 6–8 AM or 5–7 PM, every weekday. From $150 a month.' },
  { at: tAt(0, 9.1), main: 'Any open rack. Any hour.', sub: 'Book it in the app from $9, even at the door. Your phone opens it.' },
  { at: tAt(1, 11.7), main: 'Or take the whole pod.', sub: 'Trainers and small groups book all four racks from $30 an hour.' },
  { at: tAt(2, 17.15), main: 'Miss it. Lose it.', sub: 'No-shows pay in full. The rack goes straight back on the app.' },
  { at: tAt(3, 15), main: 'We sell every hour.', sub: 'Opening in Overland Park, KS. Founding members pick their rack first.' },
];
const RATE = 0.5; // playback speed: the ~13 s week plays in ~26 s, plus a ~4 s hold on Friday
const STILL_T = tAt(0, 7.3); // reduced motion: Monday before work, the normal gym at its worst
const LEGEND = (['member', 'app', 'pod'] as const).map((k) => KIND[k]);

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
    const hud = `${slot.clock.day}|${fmt(h)}|${rate}|${slot.inside}|${normal.inside}|${wait}`;
    if (hud !== s.hud) {
      s.hud = hud;
      if (dayEl.current) dayEl.current.textContent = DAYS[slot.clock.day];
      if (timeEl.current) timeEl.current.textContent = fmt(h);
      if (bRate.current) {
        bRate.current.textContent = rate;
        bRate.current.style.setProperty('--wc', prime ? KIND.member.color : KIND.app.color);
      }
      if (aWait.current) {
        aWait.current.textContent = wait > 0 ? `~${wait} min` : 'None';
        aWait.current.classList.toggle('bad', wait > 0);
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
        aria-label="A time-lapse of one weekday week in the same four-rack room, shown two ways side by side. On the left, a normal gym: before and after work the room fills with over twenty people, every rack is taken with a line behind it, and you stand in the middle facing a 25-minute wait. On the right, Slot Strength: never more than one person per rack. Members keep the same racks at sunrise and sunset, the fourth rack and the quiet hours are booked by the hour in the app, a trainer's group takes the whole pod at lunch on Tuesday, and on Wednesday an app booker no-shows and pays anyway."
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
              <div><dt>Wait for a rack</dt><dd ref={aWait}>None</dd></div>
            </dl>
            <em className="rate" style={{ ['--wc' as string]: '#9aa0aa' }}>First come, first served</em>
          </div>
          <div className="room" ref={roomA} />
          <div className="cap">
            <p className="cap-main">Everyone shows up at once.</p>
            <p className="cap-sub">Before and after work, every rack has a line. You only find out when you walk in.</p>
          </div>
        </div>

        <div className="pane b">
          <div className="pane-h">
            <p className="cchip"><i />Slot Strength</p>
            <dl className="cstats">
              <div><dt>Inside</dt><dd><Dots dotsRef={bDots} /></dd></div>
              <div><dt>Wait for a rack</dt><dd className="good">0 min</dd></div>
            </dl>
            <em className="rate" ref={bRate} />
          </div>
          <div className="room" ref={roomB} />
          <div className="cap">
            <p className="cap-main" key={`m${cap}`}>{c.main}</p>
            <p className="cap-sub" key={`s${cap}`}>{c.sub}</p>
          </div>
          <div className="pane-f">
            <ul className="flegend">
              {LEGEND.map((k) => <li key={k.name} style={{ ['--wc' as string]: k.color }}>{k.name}</li>)}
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
