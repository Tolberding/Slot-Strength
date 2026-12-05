/*
 * The film: one 4-rack room, one week, drawn isometrically on a canvas, run two ways on the same
 * clock and shown side by side.
 * It follows one person, YOU, who lifts at 7 AM every weekday.
 * - A normal gym (computeNormal): the crowd swells before and after work and every rack is taken
 *   (red) with a line behind it. You wait in line for 30 minutes, get half your hour, and the
 *   waiting adds up over the week.
 * - Slot Strength (computeScene): your rack is held for you (green) before you arrive, you walk
 *   in and lift the full hour. Booked racks are green, free racks say OPEN. Members hold three
 *   racks at Sunrise and Sunset; Monday a walk-up books at the door; Tuesday a trainer's group
 *   takes the whole pod; Wednesday a no-show's rack goes straight back on the app.
 * Everything here is a pure function of the film time t (ms).
 */
import { KIND, type Kind } from './rates';

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
export const DAY_MS = [6000, 2600, 3400, 1500, 1800];
export const STARTS = DAY_MS.map((_, i) => DAY_MS.slice(0, i).reduce((a, b) => a + b, 0));
export const FILM_MS = STARTS[4] + DAY_MS[4];
export const HOLD_MS = 2000;
export const LOOP_MS = FILM_MS + HOLD_MS;
const FRI_END_HOUR = 18; // the film comes to rest mid-Sunset on Friday, members lifting
const RED = '#ff4d45';
export const GREEN = '#1fae5b'; // booked: this rack is held for whoever booked it
const LIFTER = '#3d6bff'; // everyone else who booked
const YOU_COL = '#f2c014';
const GREY = '#9aa0aa';

// Film fraction of a day -> clock hour. Each day lingers on its own moment.
type Keys = [number, number][];
// Monday lingers on 6:45-8 AM, where YOU's two mornings play out.
const MON: Keys = [[0, 5], [0.04, 6], [0.09, 6.75], [0.43, 8.1], [0.47, 9], [0.64, 12], [0.67, 16.9], [0.95, 19], [1, 20]];
const TUE: Keys = [[0, 5], [0.04, 6.4], [0.27, 8.1], [0.31, 11.8], [0.6, 13.7], [0.65, 16.9], [0.94, 19], [1, 20]];
const WED: Keys = [[0, 5], [0.04, 6.4], [0.21, 8.1], [0.25, 11.6], [0.35, 13.4], [0.39, 16.9], [0.93, 19], [1, 20]];
const DEF: Keys = [[0, 5], [0.05, 6.4], [0.3, 8.1], [0.34, 10.8], [0.54, 13.2], [0.6, 16.9], [0.93, 19], [1, 20]];
const KEYS = [MON, TUE, WED, DEF, DEF];

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);
const overshoot = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2;

/** Piecewise-linear lookup; `from` picks which column is the input. */
const interp = (keys: Keys, v: number, from: 0 | 1 = 0) => {
  const to = 1 - from;
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1], b = keys[i];
    if (v <= b[from] || i === keys.length - 1) return a[to] + (b[to] - a[to]) * clamp((v - a[from]) / (b[from] - a[from] || 1));
  }
  return keys[keys.length - 1][to];
};

export interface Clock { day: number; hour: number; ended: boolean }

export const clockAt = (t: number): Clock => {
  if (t >= FILM_MS) return { day: 4, hour: FRI_END_HOUR, ended: true };
  let d = 4;
  for (let i = 0; i < 5; i++) if (t < STARTS[i] + DAY_MS[i]) { d = i; break; }
  let f = (t - STARTS[d]) / DAY_MS[d];
  if (d === 4) f *= interp(KEYS[4], FRI_END_HOUR, 1);
  return { day: d, hour: interp(KEYS[d], f), ended: false };
};

/** Film time at which a given weekday reaches a given hour. */
export const tAt = (day: number, hour: number) => {
  let f = interp(KEYS[day], hour, 1);
  if (day === 4) f /= interp(KEYS[4], FRI_END_HOUR, 1);
  return STARTS[day] + f * DAY_MS[day];
};

/* ---------- the week's bookings ---------- */
interface Booking { rack: number; h0: number; h1: number; kind: Kind; you?: boolean; noShow?: boolean; walkUp?: boolean }
const MEMBER_RACKS = [0, 1, 2];
export const YOU_H0 = 7, YOU_H1 = 8; // YOU lifts 7-8 AM every weekday
const YOURS: Booking = { rack: 3, h0: YOU_H0, h1: YOU_H1, kind: 'app', you: true };
const EXTRA: Booking[][] = [
  [ // Mon: a walk-up books at the door mid-morning
    YOURS,
    { rack: 1, h0: 10.6, h1: 11.8, kind: 'app', walkUp: true }, { rack: 3, h0: 10.9, h1: 11.9, kind: 'app' },
    { rack: 3, h0: 17, h1: 18, kind: 'app' }, { rack: 3, h0: 18, h1: 19, kind: 'app' },
  ],
  [ // Tue: a trainer's group takes the whole pod at lunch
    YOURS,
    ...[0, 1, 2, 3].map((rack) => ({ rack, h0: 12, h1: 13.5, kind: 'pod' as Kind })),
    { rack: 3, h0: 17, h1: 19, kind: 'app' },
  ],
  [ // Wed: an app booker no-shows at 5 PM; the rack goes back on the app and is rebooked at 5:30
    YOURS, { rack: 2, h0: 12, h1: 13, kind: 'app' },
    { rack: 3, h0: 17, h1: 17.5, kind: 'app', noShow: true }, { rack: 3, h0: 17.5, h1: 19, kind: 'app' },
  ],
  [YOURS, { rack: 0, h0: 11, h1: 12, kind: 'app' }, { rack: 3, h0: 12, h1: 13, kind: 'app' }, { rack: 3, h0: 17, h1: 19, kind: 'app' }],
  [YOURS, { rack: 2, h0: 11.5, h1: 12.5, kind: 'app' }, { rack: 3, h0: 17, h1: 19, kind: 'app' }],
];
const BOOKINGS: Booking[][] = EXTRA.map((extra) => [
  ...MEMBER_RACKS.flatMap((rack) => [{ rack, h0: 6, h1: 8, kind: 'member' as Kind }, { rack, h0: 17, h1: 19, kind: 'member' as Kind }]),
  ...extra,
]);

/** A booking's film-time beats: walk in over [t0, t1], lift until t2, walk out by t3. */
const beats = (day: number, b: Booking) => {
  const s0 = tAt(day, b.h0), s1 = tAt(day, b.h1), span = s1 - s0;
  // Short walks and a small stagger, so people arrive on the hour and stay until it ends.
  const stag = b.kind === 'app' ? 0 : Math.min(40, span * 0.02);
  const t0 = s0 + stag * b.rack, t3 = s1 - stag * (3 - b.rack);
  const w = Math.min(240, Math.max(60, span * 0.08), (t3 - t0) * 0.4);
  return { t0, t1: t0 + w, t2: t3 - w, t3 };
};

const NO_SHOW_DAY = 2;
const NO_SHOW = BOOKINGS[NO_SHOW_DAY].find((b) => b.noShow)!;
export const FORFEIT_T = beats(NO_SHOW_DAY, NO_SHOW).t1;
const PRE_MS = 700; // the walk-up's approach to the door and the booking, before walking in

/* ---------- world ---------- */
const ROOM_X = 12, ROOM_Y = 7, WALL_H = 2.8;
const RACK_Y = 1.5, STAND_Y = 2.85, DOOR_X = 6, DOOR_HALF = 0.75;
const rackX = (i: number) => 1.8 + i * 2.8;
const OUTSIDE: [number, number] = [DOOR_X, 8.1];

const cubic = (p0: number[], p1: number[], p2: number[], p3: number[], p: number) => {
  const u = 1 - p;
  return [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * p * p1[k] + 3 * u * p * p * p2[k] + p * p * p * p3[k]) as [number, number];
};
const pathAt = (i: number, p: number) => cubic(OUTSIDE, [DOOR_X, 5.4], [rackX(i), 4.6], [rackX(i), STAND_Y], p);

interface Person { x: number; y: number; z: number; color: string; alpha: number; you?: boolean; grey?: boolean }
interface RackState { color: string | null; pop: number; lift: boolean; forfeit: number; taken?: number; held?: number; heldLabel?: string; open?: boolean }
export interface Scene {
  clock: Clock;
  normal?: boolean;
  wait?: number;
  note?: { text: string; a: number; good?: boolean } | null;
  /** Normal gym only: minutes YOU has spent waiting for a rack so far this week. */
  waitedWeek?: number;
  light: number;
  racks: RackState[];
  people: Person[];
  door: { open: string | null };
  booked: { x: number; y: number; a: number } | null;
  inside: number;
}

const DAYLIGHT: Keys = [[5, 0], [6.5, 0.55], [8.5, 1], [16, 1], [18.5, 0.3], [20, 0]];

/* ---------- the same room, run as a normal gym ---------- */
// People in this room's worth of a big-box weight room on a weekday (ESTIMATE, shaped like gym
// "popular times": a before-work spike, a quiet midday, a bigger after-work spike).
const NORMAL_CROWD: Keys = [
  [5, 3], [5.5, 8], [6, 15], [6.5, 21], [7, 24], [7.5, 23], [8, 15], [8.5, 8], [9, 4], [11, 3], [12, 6], [13, 4],
  [14.5, 3], [16, 8], [16.5, 15], [17, 21], [17.5, 24], [18, 24], [18.5, 20], [19, 13], [19.5, 8], [20, 5],
];
export const crowdAt = (h: number) => interp(NORMAL_CROWD, h);
/** Minutes a newcomer waits for a rack: everyone past the four lifting shares the racks. */
export const waitAt = (n: number) => (n <= 5 ? 0 : Math.min(45, Math.max(5, Math.round(((n - 4) * 1.5) / 5) * 5)));

const CROWD_GREYS = ['#9aa0aa', '#868c96', '#b0b5bd', '#7c828c'];
const MILL: [number, number][] = [
  [3.1, 4.5], [6.3, 4.55], [9.1, 4.55], [1.2, 5.75], [6.6, 5.7], [8.9, 5.75], [11.2, 5.75],
  [2.3, 6.45], [4.6, 6.45], [5.7, 6.5], [7.8, 6.45], [10.0, 6.45],
];
const QUEUE = (r: number, q: number): [number, number] => [rackX(r) + 0.3, STAND_Y + 1.3 + q * 0.8];
const CROWD = Array.from({ length: 24 }, (_, k) => {
  let spot: [number, number], rack = -1;
  if (k < 4) { rack = [1, 3, 0, 2][k]; spot = [rackX(rack), STAND_Y]; }
  else if (k === 6) spot = [3.7, 5.45]; // YOU take this person's place at the front of rack 4's line
  else if (k < 12) { const r = [2, 0, 3, 1][(k - 4) % 4], q = Math.floor((k - 4) / 4); spot = QUEUE(r, q); }
  else spot = MILL[k - 12];
  return { th: k + 0.5, spot, rack, color: CROWD_GREYS[k % 4], side: (k % 3) - 1 };
});
const NORMAL_WALK = 300;
// YOU's 7 AM at a normal gym: in line at 7, a rack frees at 7:30, half the hour is gone, out at 8.
const YOU_LINE = QUEUE(3, 0), YOU_RACK: [number, number] = [rackX(3), STAND_Y];
const N_IN = 6.85, N_RACK = 7.5, N_OUT = 8.0;
export const WAIT_PER_DAY = (N_RACK - YOU_H0) * 60; // minutes
const RACK3 = 1; // the crowd member lifting on rack 4, who leaves at 7:30 and comes back later
const walkIn = (from: number, spot: [number, number], p: number) =>
  cubic([DOOR_X + from * 1.8, 9.0], [DOOR_X, 7.4], [spot[0], spot[1] + 1.4], spot, p);

/** Hours in a day where the crowd crosses `th` (+1 rising, -1 falling). Same every weekday. */
const crossings = (th: number) => {
  const out: { h: number; dir: number }[] = [];
  for (let i = 1; i < NORMAL_CROWD.length; i++) {
    const [h0, c0] = NORMAL_CROWD[i - 1], [h1, c1] = NORMAL_CROWD[i];
    if ((c0 - th) * (c1 - th) < 0) out.push({ h: h0 + ((th - c0) / (c1 - c0)) * (h1 - h0), dir: c1 > c0 ? 1 : -1 });
  }
  return out;
};
const CROSS = CROWD.map((c) => crossings(c.th));

/** 0 = outside, 1 = at their spot; walks in or out over NORMAL_WALK ms after the crowd crosses their threshold. */
const presence = (t: number, day: number, h: number, th: number, cross: { h: number; dir: number }[]) => {
  const inNow = crowdAt(h) > th;
  let last: { h: number; dir: number } | null = null;
  for (const c of cross) if (c.h <= h) last = c;
  if (!last) return inNow ? 1 : 0;
  const k = ease(seg(t, tAt(day, last.h), tAt(day, last.h) + NORMAL_WALK));
  return last.dir > 0 ? k : 1 - k;
};

export const computeNormal = (t: number): Scene => {
  const clock = clockAt(t), h = clock.hour, day = clock.day;
  const racks: RackState[] = [0, 1, 2, 3].map(() => ({ color: null, pop: 0, lift: false, forfeit: 0 }));
  const people: Person[] = [];
  let open: string | null = null;
  CROWD.forEach((c, k) => {
    let p = presence(t, day, h, c.th, CROSS[k]);
    // Rack 4's lifter finishes at 7:30 and gives YOU the rack; back after YOU leaves.
    if (k === RACK3) p = Math.min(p, 1 - ease(seg(h, N_RACK, N_RACK + 0.08)) + ease(seg(h, N_OUT + 0.15, N_OUT + 0.27)));
    if (p <= 0) return;
    let [x, y] = walkIn(c.side, c.spot, p);
    if (p >= 1) x += 0.05 * Math.sin(t / 260 + k * 1.7);
    if (p > 0.25 && p < 0.55) open = '#c9ccd2';
    if (c.rack >= 0 && p >= 1) racks[c.rack] = { color: null, pop: 0, lift: true, forfeit: 0 };
    people.push({ x, y, z: p < 1 ? 0.07 * Math.abs(Math.sin(p * Math.PI * 7)) : 0, color: c.color, alpha: clamp(p / 0.06) });
  });
  const here = people.filter((p) => p.y < ROOM_Y && p.alpha >= 1).length;
  const wait = waitAt(here);

  // YOU: walk in and join rack 4's line, step up at 7:30, walk out at 8.
  let note: Scene['note'] = null;
  if (h >= N_IN && h < N_OUT + 0.14 && !clock.ended) {
    let x: number, y: number, z = 0, a = 1;
    if (h < YOU_H0) {
      const k = ease(seg(h, N_IN, YOU_H0));
      [x, y] = walkIn(0, YOU_LINE, k);
      z = k < 1 ? 0.07 * Math.abs(Math.sin(k * Math.PI * 7)) : 0;
      a = clamp(k / 0.06);
      if (k > 0.25 && k < 0.55) open = '#c9ccd2';
    } else if (h < N_OUT) {
      const k = ease(seg(h, N_RACK + 0.04, N_RACK + 0.12));
      x = YOU_LINE[0] + (YOU_RACK[0] - YOU_LINE[0]) * k;
      y = YOU_LINE[1] + (YOU_RACK[1] - YOU_LINE[1]) * k;
      if (h < N_RACK) x += 0.06 * Math.sin(t / 170);
      if (k >= 1) racks[3] = { color: null, pop: 0, lift: true, forfeit: 0 };
      const mins = Math.min(WAIT_PER_DAY, Math.floor((h - YOU_H0) * 60));
      note = h < N_RACK ? { text: `WAITING ${mins} MIN`, a: 1 } : { text: `${WAIT_PER_DAY} MIN LOST`, a: 1 };
    } else {
      const k = ease(seg(h, N_OUT, N_OUT + 0.14));
      [x, y] = walkIn(1, YOU_RACK, 1 - k);
      z = 0.07 * Math.abs(Math.sin(k * Math.PI * 7));
      a = clamp((1 - k) / 0.06);
      if (k > 0.45 && k < 0.75) open = '#c9ccd2';
    }
    people.push({ x, y, z, color: YOU_COL, alpha: a, you: true });
  }
  const today = clock.ended ? WAIT_PER_DAY : seg(h, YOU_H0, N_RACK) * WAIT_PER_DAY;
  const taken = seg(here, 7, 9);
  racks.forEach((r, i) => { r.taken = r.lift ? taken : 0; if (i === 3 && h >= N_RACK && h < N_OUT) r.taken = 0; });
  return {
    clock, normal: true, wait, waitedWeek: day * WAIT_PER_DAY + today, note,
    light: Math.max(interp(DAYLIGHT, h) * 0.9, 0.93),
    racks, people, booked: null,
    door: { open },
    inside: people.filter((p) => p.y < ROOM_Y).length,
  };
};

export const computeScene = (t: number): Scene => {
  const clock = clockAt(t), h = clock.hour, day = clock.day;
  const racks: RackState[] = [0, 1, 2, 3].map(() => ({ color: null, pop: 0, lift: false, forfeit: 0 }));
  const people: Person[] = [];
  let open: string | null = null, lightsOn = 0, booked: Scene['booked'] = null;
  const busy = [false, false, false, false]; // someone is walking to, lifting at, or leaving the rack

  for (const b of BOOKINGS[day]) {
    lightsOn = Math.max(lightsOn, seg(h, b.h0 - 0.12, b.h0 + 0.02) * seg(h, b.h1 + 0.12, b.h1 - 0.02));
    const { t0, t1, t2, t3 } = beats(day, b), color = b.you ? YOU_COL : b.kind === 'member' ? KIND.member.color : LIFTER;

    if (b.noShow) {
      if (t >= t1 && t < t3) racks[b.rack].forfeit = seg(t, t1, t1 + 90) * seg(t, t3, t3 - 90);
      continue;
    }

    // The walk-up: comes in from the street, stops at the door, books on the phone, goes in.
    if (b.walkUp && t >= t0 - PRE_MS && t < t0) {
      const k = ease(seg(t, t0 - PRE_MS, t0 - 400));
      const x = DOOR_X + 3 * (1 - k), y = 9.9 + (OUTSIDE[1] - 9.9) * k;
      const paid = t >= t0 - 230; // grey until they've booked
      people.push({ x, y, z: k < 1 ? 0.07 * Math.abs(Math.sin(k * 22)) : 0, color: paid ? color : GREY, alpha: seg(t, t0 - PRE_MS, t0 - PRE_MS + 60), grey: !paid });
      booked = { x: OUTSIDE[0], y: OUTSIDE[1], a: seg(t, t0 - 340, t0 - 250) };
      continue;
    }
    if (b.walkUp && t >= t0 && t < t0 + 330) booked = { x: OUTSIDE[0], y: OUTSIDE[1], a: seg(t, t0 + 330, t0 + 200) };

    if (t < t0 || t >= t3) continue;
    busy[b.rack] = true;
    let p = 1;
    if (t < t1) p = ease(seg(t, t0, t1));
    else if (t >= t2) p = 1 - ease(seg(t, t2, t3));
    else racks[b.rack] = { color: GREEN, pop: seg(t, t1, t1 + 90), lift: true, forfeit: 0 };
    const [x, y] = pathAt(b.rack, p);
    const walking = p > 0 && p < 1;
    if (walking && p < 0.28) open = color;
    people.push({ x, y, z: walking ? 0.07 * Math.abs(Math.sin(p * Math.PI * 7)) : 0, color, alpha: clamp(p / 0.06), you: b.you });
  }

  // A booked rack is held (green, dashed) from shortly before its hour until its lifter arrives.
  for (const b of BOOKINGS[day]) {
    if (b.noShow || clock.ended) continue;
    const r = racks[b.rack], { t1 } = beats(day, b);
    if (r.lift || r.forfeit > 0 || t >= t1) continue;
    const held = seg(h, b.h0 - (b.you ? 0.75 : 0.35), b.h0 - (b.you ? 0.65 : 0.25));
    if (held > (r.held ?? 0)) { r.held = held; r.heldLabel = b.you ? `YOURS · ${YOU_H0} AM` : undefined; }
  }
  if (h >= 6 && h < 20) racks.forEach((r, i) => { r.open = !busy[i] && !r.held && !r.forfeit; });

  // What YOU see on arrival.
  let note: Scene['note'] = null;
  const you = people.find((p) => p.you);
  if (you && h >= YOU_H0 && h < YOU_H1) note = { text: h < YOU_H0 + 0.5 ? '0 MIN WAIT' : 'THE FULL HOUR', a: clamp(you.alpha), good: true };

  const daylight = interp(DAYLIGHT, h);
  return {
    clock, note,
    light: Math.max(daylight * 0.9, lightsOn * 0.93),
    racks, people, booked,
    door: { open },
    inside: people.filter((p) => !p.grey && p.y < ROOM_Y).length,
    wait: 0,
  };
};

/* ---------- drawing ---------- */
type RGB = [number, number, number];
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
const mix = (a: string, b: string, k: number) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * clamp(k))).join(',')})`;
};
const rgba = (h: string, a: number) => `rgba(${hex(h).join(',')},${a})`;

const SKY: [number, string, string][] = [
  [5, '#0c1021', '#1c2240'],
  [6.3, '#2b295c', '#f0955c'],
  [8, '#3a70be', '#9ccaf0'],
  [12.5, '#3784d4', '#c3e2fb'],
  [16.5, '#386cb5', '#f1b67d'],
  [18.3, '#29235a', '#e46955'],
  [20, '#0c1021', '#1c2240'],
];
const skyAt = (h: number): [string, string] => {
  for (let i = 1; i < SKY.length; i++) {
    const a = SKY[i - 1], b = SKY[i];
    if (h <= b[0]) {
      const k = (h - a[0]) / (b[0] - a[0]);
      return [mix(a[1], b[1], k), mix(a[2], b[2], k)];
    }
  }
  return [SKY[0][1], SKY[0][2]];
};

const C = Math.cos(Math.PI / 6), S = 0.5;
export interface View { ox: number; oy: number; u: number; side: boolean }
const B = { minX: -ROOM_Y * C, maxX: ROOM_X * C, minY: -WALL_H - 0.1, maxY: (ROOM_X + ROOM_Y) * S + 0.45 };

export interface Box { l: number; r: number; t: number; b: number }

/** Fit the whole room, centred, inside a box (canvas pixels). */
export const fitBox = (box: Box, side = true): View => {
  const bw = B.maxX - B.minX, bh = B.maxY - B.minY;
  const u = Math.max(4, Math.min((box.r - box.l) / bw, (box.b - box.t) / bh));
  return {
    u, side,
    ox: box.l + (box.r - box.l - bw * u) / 2 - B.minX * u,
    oy: box.t + (box.b - box.t - bh * u) / 2 - B.minY * u,
  };
};

type P3 = [number, number, number];
const P = (v: View, x: number, y: number, z = 0): [number, number] => [v.ox + (x - y) * C * v.u, v.oy + ((x + y) * S - z) * v.u];

const poly = (ctx: CanvasRenderingContext2D, v: View, pts: P3[], fill?: string, stroke?: string, lw = 1) => {
  ctx.beginPath();
  pts.forEach((p, i) => {
    const [sx, sy] = P(v, ...p);
    if (i) ctx.lineTo(sx, sy);
    else ctx.moveTo(sx, sy);
  });
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
};
const line = (ctx: CanvasRenderingContext2D, v: View, a: P3, b: P3, color: string, lw: number) => {
  const [ax, ay] = P(v, ...a), [bx, by] = P(v, ...b);
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.stroke();
};
/** A plate: a disc standing in the y-z plane. */
const disc = (ctx: CanvasRenderingContext2D, v: View, x: number, y: number, z: number, r: number, fill: string, stroke: string) => {
  const pts: P3[] = [];
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; pts.push([x, y + r * Math.cos(a), z + r * Math.sin(a)]); }
  poly(ctx, v, pts, fill, stroke, Math.max(1, v.u * 0.025));
};

interface Palette { floor: string; grid: string; wall: string; wallSide: string; slab: string; ink: string; inkSoft: string; plate: string; pad: string }
const palette = (L: number): Palette => ({
  floor: mix('#232733', '#efebe2', L),
  grid: mix('#2d3243', '#e0dbcf', L),
  wall: mix('#1d2130', '#fbfaf6', L),
  wallSide: mix('#181b27', '#e8e4da', L),
  slab: mix('#10131b', '#bdb7a8', L),
  ink: mix('#c3c7d2', '#1a1c21', L),
  inkSoft: mix('#5b6172', '#9b978c', L),
  plate: mix('#5d6270', '#2c2f36', L),
  pad: mix('#2b303d', '#e3ded2', L),
});

const drawRack = (ctx: CanvasRenderingContext2D, v: View, i: number, rs: RackState, pal: Palette, now: number) => {
  const x = rackX(i), y = RACK_Y, h = 2.25, ax = 0.55, ay = 0.42, lw = Math.max(1.6, v.u * 0.085);
  for (const ux of [x - ax, x + ax]) line(ctx, v, [ux, y - ay, 0], [ux, y - ay, h], pal.ink, lw);
  line(ctx, v, [x - ax, y - ay, h], [x + ax, y - ay, h], pal.ink, lw * 0.7);
  line(ctx, v, [x - ax, y + ay, h], [x + ax, y + ay, h], pal.ink, lw * 0.7);
  line(ctx, v, [x - ax, y - ay, h], [x - ax, y + ay, h], pal.ink, lw * 0.7);
  line(ctx, v, [x + ax, y - ay, h], [x + ax, y + ay, h], pal.ink, lw * 0.7);
  for (const ux of [x - ax, x + ax]) line(ctx, v, [ux, y + ay, 0], [ux, y + ay, h], pal.ink, lw);
  const z = rs.lift ? 1.3 + 0.45 * (0.5 - 0.5 * Math.cos(now / 480 + i * 1.9)) : 1.3, by = y + ay + 0.08;
  line(ctx, v, [x - 1.18, by, z], [x + 1.18, by, z], pal.inkSoft, lw * 0.55);
  const plate = rs.color ?? pal.plate;
  for (const [off, r] of [[-0.92, 0.42], [-0.8, 0.34], [0.8, 0.34], [0.92, 0.42]] as const)
    disc(ctx, v, x + off, by, z, r, plate, rgba('#000000', 0.35));
};

const drawPerson = (ctx: CanvasRenderingContext2D, v: View, p: Person) => {
  const u = v.u, [sx, sy] = P(v, p.x, p.y);
  ctx.globalAlpha = p.alpha;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(sx, sy, u * 0.3, u * 0.15, 0, 0, Math.PI * 2);
  ctx.fill();
  if (p.you) {
    ctx.strokeStyle = '#f2c014';
    ctx.lineWidth = Math.max(2, u * 0.07);
    ctx.beginPath();
    ctx.ellipse(sx, sy, u * 0.5, u * 0.25, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  const [, by] = P(v, p.x, p.y, 0.12 + p.z), [, ty] = P(v, p.x, p.y, 1.0 + p.z), [hx, hy] = P(v, p.x, p.y, 1.27 + p.z);
  ctx.fillStyle = p.color;
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = Math.max(1, u * 0.03);
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(sx - u * 0.2, ty, u * 0.4, by - ty, u * 0.18);
  else ctx.rect(sx - u * 0.2, ty, u * 0.4, by - ty);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(hx, hy, u * 0.19, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.globalAlpha = 1;
};

const font = (px: number, weight = 800) => `${weight} ${Math.round(px)}px "Barlow Condensed", "Arial Narrow", sans-serif`;

const tag = (ctx: CanvasRenderingContext2D, x: number, y: number, text: string, px: number, bg: string, fg: string, border?: string, rot = 0) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.font = font(px);
  const w = ctx.measureText(text).width + px * 0.7, hgt = px * 1.25;
  ctx.fillStyle = bg;
  ctx.fillRect(-w / 2, -hgt / 2, w, hgt);
  if (border) { ctx.strokeStyle = border; ctx.lineWidth = Math.max(1.5, px * 0.1); ctx.strokeRect(-w / 2, -hgt / 2, w, hgt); }
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, px * 0.05);
  ctx.restore();
};

const lock = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.16;
  ctx.beginPath();
  ctx.arc(0, -0.25, 0.28, Math.PI, 0);
  ctx.lineTo(0.28, 0);
  ctx.moveTo(-0.28, -0.25);
  ctx.lineTo(-0.28, 0);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fillRect(-0.45, -0.05, 0.9, 0.7);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-0.06, 0.15, 0.12, 0.26);
  ctx.restore();
};

/** The sky for the hour, with the sun crossing it, across the whole canvas. */
export const drawSky = (ctx: CanvasRenderingContext2D, h: number, W: number, H: number) => {
  const [top, bottom] = skyAt(h);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  if (h > 5.6 && h < 19.4) {
    const a = Math.PI * (1 - (h - 5.6) / 13.8), R = Math.min(W, H) * 0.055;
    const sx = W * 0.5 + Math.cos(a) * W * 0.46, sy = H * 0.98 - Math.sin(a) * H * 0.82;
    const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, R * 5);
    glow.addColorStop(0, 'rgba(255,236,190,0.55)');
    glow.addColorStop(1, 'rgba(255,236,190,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - R * 5, sy - R * 5, R * 10, R * 10);
    ctx.fillStyle = '#fff4d6';
    ctx.beginPath();
    ctx.arc(sx, sy, R, 0, Math.PI * 2);
    ctx.fill();
  }
};

/** One room, drawn into the view from fitBox. Several can share one sky. */
export const drawRoom = (ctx: CanvasRenderingContext2D, sc: Scene, v: View, now: number) => {
  const u = v.u, h = sc.clock.hour, pal = palette(sc.light);

  // Slab, back walls, floor.
  const lw = Math.max(1, u * 0.03);
  poly(ctx, v, [[0, ROOM_Y, 0], [ROOM_X, ROOM_Y, 0], [ROOM_X, ROOM_Y, -0.4], [0, ROOM_Y, -0.4]], pal.slab);
  poly(ctx, v, [[ROOM_X, 0, 0], [ROOM_X, ROOM_Y, 0], [ROOM_X, ROOM_Y, -0.4], [ROOM_X, 0, -0.4]], mix('#0a0c12', '#a39d8e', sc.light));
  poly(ctx, v, [[0, 0, 0], [0, ROOM_Y, 0], [0, ROOM_Y, WALL_H], [0, 0, WALL_H]], pal.wallSide, rgba('#000000', 0.18), lw);
  poly(ctx, v, [[0, 0, 0], [ROOM_X, 0, 0], [ROOM_X, 0, WALL_H], [0, 0, WALL_H]], pal.wall, rgba('#000000', 0.18), lw);

  // Painted wordmark and a wall clock on the back wall (drawn in the wall's own plane).
  ctx.save();
  ctx.transform(C * u, S * u, 0, u, v.ox, v.oy);
  ctx.scale(0.01, 0.01);
  ctx.font = font(64);
  ctx.fillStyle = rgba('#000000', 0.07 + 0.05 * sc.light);
  if (sc.light < 0.4) ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.textBaseline = 'alphabetic';
  if (!sc.normal) ctx.fillText('SLOT STRENGTH', 70, -175);
  ctx.translate(1080, -185);
  ctx.fillStyle = mix('#2a2f3d', '#ffffff', sc.light);
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  const hand = (ang: number, len: number, wdt: number) => {
    ctx.lineWidth = wdt;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.sin(ang) * len, -Math.cos(ang) * len);
    ctx.stroke();
  };
  hand(((h % 12) / 12) * Math.PI * 2, 22, 6);
  hand((h % 1) * Math.PI * 2, 33, 4);
  ctx.restore();

  poly(ctx, v, [[0, 0, 0], [ROOM_X, 0, 0], [ROOM_X, ROOM_Y, 0], [0, ROOM_Y, 0]], pal.floor);
  for (let x = 1; x < ROOM_X; x++) line(ctx, v, [x, 0, 0], [x, ROOM_Y, 0], pal.grid, 1);
  for (let y = 1; y < ROOM_Y; y++) line(ctx, v, [0, y, 0], [ROOM_X, y, 0], pal.grid, 1);

  // Platforms: lit in the slot's colour while its member has the rack.
  sc.racks.forEach((rs, i) => {
    const x = rackX(i), pts: P3[] = [[x - 1.2, 0.35, 0], [x + 1.2, 0.35, 0], [x + 1.2, 3.4, 0], [x - 1.2, 3.4, 0]];
    poly(ctx, v, pts, pal.pad);
    if (rs.held && rs.held > 0 && !rs.color) {
      ctx.globalAlpha = rs.held;
      ctx.setLineDash([u * 0.22, u * 0.14]);
      poly(ctx, v, pts, rgba(GREEN, 0.16), GREEN, Math.max(1.5, u * 0.06));
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }
    if (rs.color) poly(ctx, v, pts, rgba(rs.color, 0.34), rs.color, Math.max(1.5, u * 0.06));
    if (rs.taken && rs.taken > 0) {
      ctx.globalAlpha = rs.taken;
      poly(ctx, v, pts, rgba(RED, 0.22), RED, Math.max(1.5, u * 0.05));
      ctx.globalAlpha = 1;
    }
    if (rs.forfeit > 0) {
      ctx.globalAlpha = rs.forfeit;
      ctx.setLineDash([u * 0.22, u * 0.14]);
      poly(ctx, v, pts, rgba(RED, 0.12), RED, Math.max(1.5, u * 0.06));
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }
  });

  // Door threshold.
  const doorCol = sc.door.open;
  if (doorCol) poly(ctx, v, [[DOOR_X - DOOR_HALF, ROOM_Y - 0.12, 0], [DOOR_X + DOOR_HALF, ROOM_Y - 0.12, 0], [DOOR_X + DOOR_HALF, ROOM_Y + 0.12, 0], [DOOR_X - DOOR_HALF, ROOM_Y + 0.12, 0]], doorCol);

  // Racks and people inside, back to front.
  const inside = sc.people.filter((p) => p.y <= ROOM_Y), outside = sc.people.filter((p) => p.y > ROOM_Y);
  const items: { d: number; draw: () => void }[] = [
    ...sc.racks.map((rs, i) => ({ d: rackX(i) + RACK_Y + 0.5, draw: () => drawRack(ctx, v, i, rs, pal, now) })),
    ...inside.map((p) => ({ d: p.x + p.y, draw: () => drawPerson(ctx, v, p) })),
  ];
  items.sort((a, b) => a.d - b.d).forEach((it) => it.draw());

  // Low front walls with the door gap, posts and the door light.
  const fw = 0.32, edge = rgba('#000000', 0.25);
  poly(ctx, v, [[0, ROOM_Y, 0], [DOOR_X - DOOR_HALF, ROOM_Y, 0], [DOOR_X - DOOR_HALF, ROOM_Y, fw], [0, ROOM_Y, fw]], pal.wallSide, edge, lw);
  poly(ctx, v, [[DOOR_X + DOOR_HALF, ROOM_Y, 0], [ROOM_X, ROOM_Y, 0], [ROOM_X, ROOM_Y, fw], [DOOR_X + DOOR_HALF, ROOM_Y, fw]], pal.wallSide, edge, lw);
  poly(ctx, v, [[ROOM_X, 0, 0], [ROOM_X, ROOM_Y, 0], [ROOM_X, ROOM_Y, fw], [ROOM_X, 0, fw]], pal.wall, edge, lw);
  const postW = Math.max(2, u * 0.09);
  line(ctx, v, [DOOR_X - DOOR_HALF, ROOM_Y, 0], [DOOR_X - DOOR_HALF, ROOM_Y, 1.75], pal.ink, postW);
  line(ctx, v, [DOOR_X + DOOR_HALF, ROOM_Y, 0], [DOOR_X + DOOR_HALF, ROOM_Y, 1.75], pal.ink, postW);
  line(ctx, v, [DOOR_X - DOOR_HALF, ROOM_Y, 1.75], [DOOR_X + DOOR_HALF, ROOM_Y, 1.75], doorCol ?? pal.ink, postW * (doorCol ? 1.6 : 1));

  outside.sort((a, b) => a.x + a.y - (b.x + b.y)).forEach((p) => drawPerson(ctx, v, p));

  // Labels on top.
  sc.racks.forEach((rs, i) => {
    const [lx, ly] = P(v, rackX(i), RACK_Y, 2.75);
    if (rs.color && rs.pop > 0) lock(ctx, lx, ly, u * 0.55 * overshoot(rs.pop), rs.color);
    if (rs.taken && rs.taken > 0) {
      ctx.globalAlpha = rs.taken;
      tag(ctx, lx, ly, 'TAKEN', u * 0.38 * overshoot(rs.taken), RED, '#ffffff', undefined, -0.08);
      ctx.globalAlpha = 1;
    }
    if (rs.forfeit > 0) {
      ctx.globalAlpha = rs.forfeit;
      tag(ctx, lx, ly - u * 0.1, 'NO-SHOW', u * 0.46, '#ffffff', RED, RED, -0.12);
      tag(ctx, lx + u * 0.08, ly + u * 0.5, 'BACK ON THE APP', u * 0.3, GREEN, '#ffffff', undefined, -0.12);
      ctx.globalAlpha = 1;
    }
    if (rs.held && rs.held > 0 && rs.heldLabel) {
      ctx.globalAlpha = rs.held;
      tag(ctx, lx, ly, rs.heldLabel, u * 0.4 * overshoot(rs.held), GREEN, '#ffffff');
      ctx.globalAlpha = 1;
    } else if (rs.open) {
      ctx.globalAlpha = 0.92;
      tag(ctx, lx, ly + u * 0.1, 'OPEN', u * 0.3, 'rgba(255,255,255,0.92)', '#2a2f3d', GREEN);
      ctx.globalAlpha = 1;
    }
  });
  const you = sc.people.find((p) => p.you);
  if (you) {
    const [yx, yy] = P(v, you.x, you.y, 1.95 + you.z);
    ctx.globalAlpha = you.alpha;
    tag(ctx, yx, yy, 'YOU', u * 0.36, '#f2c014', '#121315');
    if (sc.note && sc.note.a > 0) {
      ctx.globalAlpha = you.alpha * sc.note.a;
      const c = sc.note.good ? GREEN : RED;
      tag(ctx, yx, yy - u * 0.62, sc.note.text, u * 0.4, c, '#ffffff');
    }
    ctx.globalAlpha = 1;
  }
  if (sc.booked && sc.booked.a > 0) {
    const [bx, by] = P(v, sc.booked.x + 0.6, sc.booked.y + 0.6, 2.3);
    ctx.globalAlpha = sc.booked.a;
    tag(ctx, bx, by, 'BOOKED · $9', u * 0.34 * overshoot(sc.booked.a), GREEN, '#ffffff');
    ctx.globalAlpha = 1;
  }
};
