/*
 * The live floor: the board's sample day drawn as the gym floor and played as a time-lapse.
 * Twelve racks in three glass pods off one corridor, and one door your phone unlocks.
 * Every frame is a pure function of the clock t (hours, 5.0 to 22.0), so the floor can play, pause
 * and jump to whatever hour the board points at. The same day can also be run as a normal
 * first-come gym of the same size: the crowd swells, every rack is taken and a line forms.
 * In the investor view each rack grows a column of what it has earned so far today.
 */
import {
  FILL_ORDER,
  HOURS,
  MEMBER_HOUR,
  PODS,
  RACKS,
  RACKS_PER_POD,
  dayBoard,
  isWeekend,
  normalAt,
  normalNow,
  normalTaken,
  podOf,
  podsFor,
  RENT_PER_RACK_DAY,
  type Demand,
} from './board';
import { TIERS, tierAt, type Tier } from './rates';

export const T_OPEN = HOURS[0];
export const T_CLOSE = HOURS[HOURS.length - 1] + 1;
export const LOOP_START = T_OPEN + 0.5;
export type RoomView = 'slot' | 'normal' | 'investor';
export interface Spot { r: number; h: number }

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);
const pop = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2;
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const clockText = (t: number) => {
  const m = Math.floor(t * 60 + 1e-6), h = Math.floor(m / 60) % 24, mm = m % 60;
  return `${((h + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
};

/* ---------- the floor plan (units are about a metre) ----------
 * Three pods side by side along the back, each a glass room with four racks in two rows and an aisle
 * down the middle. A corridor runs along the front to the one door. A lifter stands inside the rack,
 * under the bar. */
const PAD_W = 2.2, AISLE = 0.9, ROW_D = 3.4, POD_GAP = 0.6, EDGE = 0.4;
const POD_W = PAD_W * 2 + AISLE + 0.2;
const podX0 = (p: number) => EDGE + p * (POD_W + POD_GAP);
const podMid = (p: number) => podX0(p) + POD_W / 2;
const podAt = (x: number) => clamp(Math.floor((x - EDGE + POD_GAP / 2) / (POD_W + POD_GAP)), 0, PODS.length - 1);
const rackX = (r: number) => podMid(podOf(r)) + (r % 2 ? 1 : -1) * (AISLE / 2 + PAD_W / 2);
const row = (r: number) => Math.floor((r % RACKS_PER_POD) / 2); // 0 back, 1 front
const PAD_Y0 = 0.3;
const padY0 = (r: number) => PAD_Y0 + row(r) * ROW_D;
const padY1 = (r: number) => padY0(r) + ROW_D - 0.3;
const rackY = (r: number) => padY0(r) + 1.0;
// The investor view's revenue column stands on the pad's outer edge, clear of the lifter and the number.
const colX = (r: number) => rackX(r) + (r % 2 ? 0.62 : -0.62);
const colY = (r: number) => padY0(r) + 2.25;
const POD_Y = PAD_Y0 + ROW_D * 2 + 0.1, COACH_Y = PAD_Y0 + ROW_D - 0.15;
const ROOM_X = EDGE * 2 + PODS.length * POD_W + (PODS.length - 1) * POD_GAP;
const ROOM_Y = POD_Y + 2.9, WALL_H = 2.7;
const DOOR_X = podMid(1), DOOR_HALF = 0.85, OUT_Y = ROOM_Y + 1.9;

type P2 = [number, number];

/** From the street, through the door, along the corridor, up the pod's aisle, to a spot. */
const routeCache = new Map<string, { pts: P2[]; len: number[] }>();
const walk = (x: number, y: number, p: number, side: number): P2 => {
  const key = `${x.toFixed(2)},${y.toFixed(2)},${side.toFixed(2)}`;
  let rt = routeCache.get(key);
  if (!rt) {
    const start: P2 = [DOOR_X + side * 1.5, OUT_Y], door: P2 = [DOOR_X + side * 0.25, ROOM_Y - 0.4];
    let pts: P2[];
    if (y < POD_Y) {
      const m = podMid(podAt(x));
      pts = [start, door, [m, POD_Y + 0.7], [m, y], [x, y]];
    } else pts = [start, door, [x, y]];
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    rt = { pts, len };
    routeCache.set(key, rt);
  }
  const d = clamp(p) * rt.len[rt.len.length - 1];
  for (let i = 1; i < rt.pts.length; i++) {
    if (d <= rt.len[i] || i === rt.pts.length - 1) {
      const k = clamp((d - rt.len[i - 1]) / (rt.len[i] - rt.len[i - 1] || 1)), a = rt.pts[i - 1], b = rt.pts[i];
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    }
  }
  return [x, y];
};

/* ---------- who is in the room, from the board ---------- */
export const COL = {
  member: '#3d6bff',
  /** Members are drawn lighter than their blue platform, so they stand out on it. */
  memberFig: '#a8bcff',
  booked: '#b9bec7',
  pod: '#f2c014',
  coach: '#f2c014',
  you: '#1fae5b',
  red: '#e5483f',
  crowd: ['#8b919b', '#737983', '#a3a8b0', '#666c76'],
};
type Who = 'member' | 'booked' | 'pod' | 'coach' | 'you';
/** One visit. `prices` holds what each of its hours earns (0 for members, who prepay). */
interface Stint { who: Who; r: number; h0: number; h1: number; prices: number[]; x: number; y: number; pod?: number; label?: string; seed: number }

const stintCache = new Map<string, Stint[]>();

/** Every visit in the sample day: members, app bookings (up to two hours), pods with a coach, and you. */
function dayStints(d: number, yours: Spot | null, demand: Demand): Stint[] {
  const key = `${d}:${demand}:${yours ? `${yours.r}-${yours.h}` : ''}`;
  const hit = stintCache.get(key);
  if (hit) return hit;
  const cells = dayBoard(d, demand), out: Stint[] = [];
  const add = (s: Omit<Stint, 'seed' | 'x' | 'y'> & Partial<Pick<Stint, 'x' | 'y'>>) =>
    out.push({ x: rackX(s.r), y: rackY(s.r), ...s, seed: hash(s.r * 31 + s.h0 * 7 + out.length * 3) });
  for (let r = 0; r < RACKS; r++) {
    let i = 0;
    while (i < HOURS.length) {
      const c = cells[r][i], h = HOURS[i];
      if (yours && yours.r === r && yours.h === h && c.kind === 'open') {
        add({ who: 'you', r, h0: h, h1: h + 1, prices: [c.price] });
        i++;
        continue;
      }
      if (c.kind !== 'member' && c.kind !== 'booked') {
        i++;
        continue;
      }
      const prices = [c.kind === 'booked' ? c.price : 0];
      let j = i + 1;
      while (j < HOURS.length) {
        const n = cells[r][j];
        if (n.kind !== c.kind || (n.kind === 'member' && n.first) || (n.kind === 'booked' && j - i >= 2)) break;
        prices.push(n.kind === 'booked' ? n.price : 0);
        j++;
      }
      add({ who: c.kind, r, h0: h, h1: h + (j - i), prices });
      i = j;
    }
  }
  const pods = podsFor(d, demand).sort((a, b) => a.pod - b.pod || a.h - b.h);
  for (let k = 0; k < pods.length; k++) {
    const p0 = pods[k], podPrice = (h: number) => TIERS[tierAt(h, isWeekend(d))].pod;
    const prices = [podPrice(p0.h)];
    while (k + 1 < pods.length && pods[k + 1].pod === p0.pod && pods[k + 1].h === p0.h + prices.length) {
      prices.push(podPrice(p0.h + prices.length));
      k++;
    }
    const h1 = p0.h + prices.length;
    for (let q = 0; q < RACKS_PER_POD; q++) add({ who: 'pod', r: p0.pod * RACKS_PER_POD + q, h0: p0.h, h1, prices: prices.map(() => 0), pod: p0.pod });
    add({ who: 'coach', r: p0.pod * RACKS_PER_POD + 1, h0: p0.h, h1, prices, pod: p0.pod, label: p0.who, x: podMid(p0.pod), y: COACH_Y });
  }
  stintCache.set(key, out);
  return out;
}

/** Your walk: your phone unlocks the door at :55 and you step under the bar right on the hour. */
export const YOU_WALK = 1 / 12;

/** Walk in over [a0, a1], lift, walk out over [l0, l1]. Other people arrive a few minutes early. */
const beats = (s: Stint) => {
  if (s.who === 'you') return { a0: s.h0 - YOU_WALK, a1: s.h0, l0: s.h1 - 0.1, l1: s.h1 + 0.01 };
  const a0 = s.h0 - 0.17 + s.seed * 0.07;
  const l0 = s.h1 - 0.1 + ((s.seed * 7) % 1) * 0.05;
  return { a0, a1: a0 + 0.11, l0, l1: l0 + 0.11 };
};

/** How long the door-unlocked moment lasts, from the start of your walk. */
const UNLOCK = 0.045;

/* ---------- one moment ---------- */
export interface Person { x: number; y: number; z: number; color: string; a: number; walking: boolean; rack?: number; you?: boolean; coach?: boolean }
export interface PadState { lit: string | null; lift: boolean; held: number; taken: number; focus: boolean; flash: number }
export interface Tag { x: number; y: number; z: number; text: string; bg: string; fg: string; a: number; size: number; essential?: boolean; pop?: number }
export interface Scene {
  t: number;
  view: RoomView;
  people: Person[];
  pads: PadState[];
  pods: { a: number; label: string }[];
  /** The investor view: what each rack has earned so far, as stacked blocks. */
  cols: { c: string; v: number; hs: number }[][] | null;
  door: string | null;
  /** 0..1 while your phone is unlocking the door. */
  unlock: number;
  tags: Tag[];
  inside: number;
  lifting: number;
  wait: number;
  sold: number;
  prepaidHours: number;
}

const placed = (x: number, y: number, p: number, side: number, color: string, extra: Partial<Person> = {}): Person => {
  const [px, py] = walk(x, y, p, side), walking = p > 0 && p < 1;
  return { x: px, y: py, z: walking ? 0.06 * Math.abs(Math.sin(p * Math.PI * 9)) : 0, a: clamp(p / 0.07), color, walking, ...extra };
};
const nearDoor = (p: Person) => p.walking && Math.abs(p.y - ROOM_Y) < 0.75;

// At a normal gym, people who aren't on a rack queue behind the taken ones, then stand around.
// Back-row racks queue in the aisle, front-row racks out in the corridor.
function queueAt(r: number, q: number): P2 {
  const side = r % 2 ? 1 : -1;
  return row(r) === 0 ? [podMid(podOf(r)) + side * 0.22, rackY(r) + 0.95 + q * 0.6] : [rackX(r) + side * 0.3, POD_Y + 0.55 + q * 0.75];
}
const QUEUE: P2[] = [
  ...[0, 1].flatMap((q) => FILL_ORDER.map((r) => queueAt(r, q))),
  [2.4, POD_Y + 1.5], [5.6, POD_Y + 2.1], [11.0, POD_Y + 1.4], [13.4, POD_Y + 2.0], [15.8, POD_Y + 1.3], [4.0, POD_Y + 0.8],
];

/**
 * A crowd member is in the gym while f(t) is above their threshold. They walk in (or out) over
 * WALK_N hours from the moment it crosses, so nobody is ever left frozen halfway through the door.
 */
const WALK_N = 0.1, LOOK = 0.02;
function presence(f: (t: number) => number, th: number, t: number) {
  const now = f(t) > th;
  for (let k = 1; k * LOOK <= WALK_N + LOOK; k++) {
    if (f(t - k * LOOK) > th !== now) {
      const p = clamp(((k - 0.5) * LOOK) / WALK_N);
      return now ? p : 1 - p;
    }
  }
  return now ? 1 : 0;
}

/** Who has rack r at hour h, for the hover tag. */
function stateAt(d: number, f: Spot, view: RoomView, demand: Demand) {
  if (f.h < T_OPEN || f.h >= T_CLOSE) return '';
  if (view === 'normal') return normalTaken(d, f.h, f.r) ? 'TAKEN' : 'FREE';
  const c = dayBoard(d, demand)[f.r][f.h - T_OPEN], inv = view === 'investor';
  switch (c.kind) {
    case 'open': return inv ? `UNSOLD · $${c.price}` : `OPEN · $${c.price}`;
    case 'booked': return inv ? `BOOKED · $${c.price}` : 'BOOKED';
    case 'member': return inv ? 'MEMBER · PREPAID' : 'MEMBER';
    case 'pod': return inv ? `WHOLE POD · $${c.price}` : 'WHOLE POD';
  }
}

export function computeRoom(d: number, t: number, view: RoomView, yours: Spot | null, focus: Spot | null, demand: Demand = 'plan'): Scene {
  const pads: PadState[] = Array.from({ length: RACKS }, () => ({ lit: null, lift: false, held: 0, taken: 0, focus: false, flash: 0 }));
  const pods = PODS.map(() => ({ a: 0, label: '' }));
  const people: Person[] = [], tags: Tag[] = [];
  let door: string | null = null, unlock = 0, wait = 0, sold = 0, prepaidHours = 0;
  const cols = view === 'investor' ? pads.map(() => [] as { c: string; v: number; hs: number }[]) : null;
  let podFocus = -1; // a whole pod is in focus: its own tag replaces the pod banner
  if (focus) {
    pads[focus.r].focus = true;
    // The pointed-at rack and hour, and who has it then. Your own rack-hour already has its tags.
    if (!yours || yours.r !== focus.r || yours.h !== focus.h || view === 'normal') {
      const state = stateAt(d, focus, view, demand);
      const at = clockText(focus.h).replace(':00', '');
      if (state?.startsWith('WHOLE POD')) {
        podFocus = podOf(focus.r);
        tags.push({ x: podMid(podFocus), y: COACH_Y, z: 3.1, text: `POD ${PODS[podFocus]} · ${at} · ${state}`, bg: '#fff', fg: '#0f1114', a: 1, size: 0.42 });
      } else {
        tags.push({ x: rackX(focus.r), y: rackY(focus.r), z: 2.75, text: `RACK ${focus.r + 1} · ${at}${state ? ` · ${state}` : ''}`, bg: '#fff', fg: '#0f1114', a: 1, size: 0.42 });
      }
    }
  }
  const youTag = (p: Person, note?: string, good = true) => {
    tags.push({ x: p.x, y: p.y, z: 1.9 + p.z, text: 'YOU', bg: COL.you, fg: '#fff', a: p.a, size: 0.46, essential: true });
    if (note) tags.push({ x: p.x, y: p.y, z: 2.6 + p.z, text: note, bg: good ? '#fff' : COL.red, fg: good ? '#0f1114' : '#fff', a: p.a, size: 0.46, essential: true });
  };

  if (view !== 'normal') {
    for (const s of dayStints(d, yours, demand)) {
      const { a0, a1, l0, l1 } = beats(s);
      // Money and prepaid hours, counted as each hour starts.
      s.prices.forEach((price, k) => {
        const hs = s.h0 + k;
        if (t < hs) return;
        if (s.who === 'member') prepaidHours++;
        sold += price;
        if (cols && s.who !== 'coach') {
          const v = s.who === 'member' ? MEMBER_HOUR : s.who === 'pod' ? TIERS[tierAt(hs, isWeekend(d))].pod / RACKS_PER_POD : price;
          cols[s.r].push({ c: COL[s.who], v: v * seg(t, hs, hs + 0.12), hs });
        }
        if (view === 'investor' && price && t < hs + 0.4) {
          const k2 = seg(t, hs, hs + 0.4), coach = s.who === 'coach';
          tags.push({ x: coach ? s.x : colX(s.r), y: coach ? COACH_Y : colY(s.r), z: (coach ? 4.1 : 2.6) + k2 * 1.4, text: `+$${price}`, bg: coach ? COL.pod : '#fff', fg: '#121315', a: 1 - seg(k2, 0.65, 1), size: 0.46, pop: seg(k2, 0, 0.12) });
        }
      });
      if (s.who === 'you' && t < a1) {
        const held = seg(t, s.h0 - 0.8, s.h0 - 0.74);
        pads[s.r].held = held;
        if (held > 0 && t < a0) tags.push({ x: s.x, y: s.y, z: 2.7, text: `YOURS · ${clockText(s.h0).replace(':00', '')}`, bg: COL.you, fg: '#fff', a: held, size: 0.44, pop: held, essential: true });
      }
      if (s.who === 'coach' && t >= s.h0 - 0.08 && t < s.h1 + 0.04) {
        pods[s.pod!] = { a: seg(t, s.h0 - 0.08, s.h0 - 0.03) * (1 - seg(t, s.h1, s.h1 + 0.04)), label: s.pod === podFocus ? '' : `${s.label} · $${s.prices[0]}/hr`.toUpperCase() }; // a focused pod keeps its outline; its own tag replaces the banner
      }
      if (t < a0 || t >= l1) continue;
      const p = t < a1 ? ease(seg(t, a0, a1)) : t >= l0 ? 1 - ease(seg(t, l0, l1)) : 1;
      const per = placed(s.x, s.y, p, s.seed * 2 - 1, s.who === 'member' ? COL.memberFig : COL[s.who], { you: s.who === 'you', coach: s.who === 'coach' });
      people.push(per);
      if (nearDoor(per)) door = COL[s.who];
      if (s.who === 'coach') continue;
      if (p >= 1) {
        per.rack = s.r;
        pads[s.r].lit = COL[s.who];
        pads[s.r].lift = true;
        pads[s.r].flash = 1 - seg(t, a1, a1 + 0.08);
      }
      if (s.who === 'you') {
        const opening = t < a0 + UNLOCK;
        if (opening) {
          unlock = seg(t, a0, a0 + 0.01) * (1 - seg(t, a0 + UNLOCK - 0.01, a0 + UNLOCK));
          door = COL.you;
          tags.push({ x: DOOR_X + 1.9, y: ROOM_Y, z: 2.5, text: `DOOR UNLOCKED · ${clockText(a0)}`, bg: COL.you, fg: '#fff', a: unlock, size: 0.5, essential: true });
        } else youTag(per, p >= 1 ? (t < s.h0 + 0.4 ? '0 MIN WAIT' : 'THE FULL HOUR') : undefined);
      }
    }
  } else {
    const n = normalNow(d, t);
    wait = n.wait;
    const takenAt = (tt: number) => normalNow(d, tt).taken;
    const othersAt = (tt: number) => Math.min(QUEUE.length, normalNow(d, tt).perFour * 3 * 0.55 * 0.7);
    const yH = yours ? yours.h : -9, yR = yours ? yours.r : -1;
    const yTaken = !!yours && normalTaken(d, yours.h, yours.r), yWait = yours && yTaken ? normalAt(d, yours.h).wait : 0;
    const yOn = yH + yWait / 60; // when YOU get the rack
    for (let k = 0; k < RACKS; k++) {
      const r = FILL_ORDER[k];
      let p = presence(takenAt, k + 0.5, t);
      // Whoever has YOUR rack leaves when your wait is up (or before you arrive if it was free).
      const away = yTaken ? [yOn - 0.07, yOn - 0.01] : [yH - 0.2, yH - 0.1];
      if (r === yR) p = Math.min(p, 1 - seg(t, away[0], away[1]) + seg(t, yH + 1.08, yH + 1.2));
      if (p <= 0) continue;
      const per = placed(rackX(r), rackY(r), ease(p), hash(k) * 2 - 1, COL.crowd[k % 4]);
      people.push(per);
      if (nearDoor(per)) door = '#9aa0aa';
      if (p >= 1) {
        per.rack = r;
        pads[r].lift = true;
      }
      pads[r].taken = seg(p, 0.85, 1);
    }
    const youQueue = yTaken && t >= yH - YOU_WALK - 0.1 && t < yOn + 0.05;
    for (let j = 0; j < QUEUE.length; j++) {
      const p = presence(othersAt, j + 0.5, t);
      if (p <= 0) continue;
      // The front of your rack's line is yours while you wait: whoever would stand there stands behind.
      const [qx, qy] = youQueue && j < RACKS && FILL_ORDER[j] === yR ? queueAt(yR, 2) : QUEUE[j];
      const per = placed(qx, qy, ease(p), hash(j + 40) * 2 - 1, COL.crowd[(j + 1) % 4]);
      people.push(per);
      if (nearDoor(per)) door = '#9aa0aa';
    }
    if (yours && t >= yH - YOU_WALK && t < yH + 1.03) {
      const front: P2 = queueAt(yR, 0), rack: P2 = [rackX(yR), rackY(yR)];
      let per: Person, note: string | undefined, good = false;
      if (t < yH) {
        const [tx, ty] = yTaken ? front : rack;
        per = placed(tx, ty, ease(seg(t, yH - YOU_WALK, yH)), 0.3, COL.you);
      } else if (t < yH + 0.92) {
        const k = yTaken ? ease(seg(t, yOn, yOn + 0.04)) : 1;
        per = { x: front[0] + (rack[0] - front[0]) * k, y: front[1] + (rack[1] - front[1]) * k, z: 0, color: COL.you, a: 1, walking: false };
        if (k >= 1) {
          per.rack = yR;
          pads[yR].lift = true;
          pads[yR].lit = COL.you;
          pads[yR].taken = 0;
        }
        const mins = Math.min(yWait, Math.floor((t - yH) * 60));
        note = !yTaken ? 'A FREE RACK, THIS TIME' : t < yOn ? `WAITING ${mins} MIN` : `${yWait} MIN LOST`;
        good = !yTaken;
      } else {
        per = placed(rack[0], rack[1], 1 - ease(seg(t, yH + 0.92, yH + 1.03)), 0.3, COL.you);
      }
      per.you = true;
      people.push(per);
      if (nearDoor(per)) door = '#9aa0aa';
      youTag(per, note, good);
    }
  }
  cols?.forEach((c) => c.sort((a, b) => a.hs - b.hs)); // each column stacks in the order the hours were earned
  const inside = people.filter((p) => p.y < ROOM_Y && p.a >= 1).length;
  return { t, view, people, pads, pods, cols, door, unlock, tags, inside, lifting: pads.filter((p) => p.lift).length, wait, sold, prepaidHours };
}

/** Time-lapse speed in clock hours per second: quick through quiet hours, slower at busy ones, easing off
 * around each hour when people come and go, and slow motion while you walk in to your rack. */
const SPEED: Record<Tier, number> = { peak: 0.5, shoulder: 1.0, offpeak: 2.0 };
export const rateAt = (d: number, t: number, yourHour: number | null) => {
  let r = SPEED[tierAt(Math.min(T_CLOSE - 1, Math.floor(t)), isWeekend(d))];
  const f = Math.abs(t - Math.round(t));
  r *= 0.35 + 0.65 * seg(f, 0.03, 0.2);
  if (yourHour != null) {
    const h = yourHour;
    if (t > h - 0.3 && t < h - YOU_WALK - 0.012) r = Math.min(r, 0.15);
    else if (t >= h - YOU_WALK - 0.012 && t < h + 0.02) r = Math.min(r, 0.03); // the door and the walk
    else if (t >= h + 0.02 && t < h + 0.3) r = Math.min(r, 0.14); // 0 MIN WAIT
  }
  return r;
};

/** Where the camera dives while you walk in: the door and your rack, 1.75x closer. */
export const DIVE_ZOOM = 1.75;
export function diveFor(t: number, view: RoomView, yours: Spot | null) {
  if (!yours || view !== 'slot' || t < yours.h - YOU_WALK - 0.04 || t > yours.h + 0.28) return null;
  return { x: (DOOR_X + rackX(yours.r)) / 2, y: (ROOM_Y + rackY(yours.r)) / 2 };
}

/* ---------- drawing ---------- */
const C = Math.cos(Math.PI / 6), S = 0.5;
export interface Viewport { ox: number; oy: number; u: number }
const BOX = { minX: -(ROOM_Y + 0.3) * C, maxX: (ROOM_X + 0.3) * C, minY: -WALL_H - 0.35, maxY: (ROOM_X + ROOM_Y) * S + 0.55 };
export const ROOM_ASPECT = (BOX.maxX - BOX.minX) / (BOX.maxY - BOX.minY);
export const fit = (w: number, h: number): Viewport => {
  const bw = BOX.maxX - BOX.minX, bh = BOX.maxY - BOX.minY, u = Math.min(w / bw, h / bh);
  return { u, ox: (w - bw * u) / 2 - BOX.minX * u, oy: (h - bh * u) / 2 - BOX.minY * u };
};

type P3 = [number, number, number];
const P = (v: Viewport, x: number, y: number, z = 0): P2 => [v.ox + (x - y) * C * v.u, v.oy + ((x + y) * S - z) * v.u];

/** The camera: zoom `z` toward the floor point (fx, fy), sliding it toward (tx, ty) on screen as it zooms. */
export function zoomed(base: Viewport, z: number, fx: number, fy: number, w: number, h: number): Viewport {
  if (z <= 1.001) return base;
  const [sx, sy] = P(base, fx, fy, 0.8), k = (z - 1) / (DIVE_ZOOM - 1);
  const tx = sx + (w / 2 - sx) * k, ty = sy + (h * 0.55 - sy) * k, u = base.u * z;
  return { u, ox: tx - (fx - fy) * C * u, oy: ty - ((fx + fy) * S - 0.8) * u };
}

/** The rack under a point on the canvas, or -1. Tries the floor, then body height. */
export function pickRack(v: Viewport, sx: number, sy: number) {
  let best = -1, depth = -Infinity;
  for (const z of [0, 1.0, 1.8]) {
    const a = (sx - v.ox) / (C * v.u), b = (sy - v.oy + z * v.u) / (S * v.u);
    const x = (a + b) / 2, y = (b - a) / 2;
    for (let r = 0; r < RACKS; r++) {
      const d = rackX(r) + rackY(r);
      if (d > depth && Math.abs(x - rackX(r)) <= PAD_W / 2 && y >= padY0(r) && y <= padY1(r)) [best, depth] = [r, d];
    }
  }
  return best; // what's drawn on top wins
}

type RGB = [number, number, number];
const hex = (h: string): RGB =>
  (h.startsWith('rgb') ? h.slice(h.indexOf('(') + 1).split(',').slice(0, 3).map((n) => parseFloat(n)) : [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))) as RGB;
const rgba = (h: string, a: number) => `rgba(${hex(h).join(',')},${a})`;
const mix = (a: string, b: string, k: number) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((x, i) => Math.round(x + (B[i] - x) * clamp(k))).join(',')})`;
};
const shade = (h: string, k: number) => mix(h, k > 0 ? '#ffffff' : '#000000', Math.abs(k));

const PAL = {
  floor: '#1a1d22', podFloor: '#141619', grid: '#1f2328', pad: '#1e2126', padEdge: '#2c3139',
  wall: '#1d2026', wallSide: '#17191e', wallTop: '#3a3f48', slab: '#08090b', ink: '#a2a9b4', plate: '#2b2f36',
  glass: 'rgba(150,180,225,0.06)', glassEdge: 'rgba(175,198,235,0.3)', paint: '#525865',
};

const SKY: [number, string, string][] = [
  [5, '#0a0d18', '#141a2c'], [6.1, '#29285a', '#e3865a'], [7.4, '#3b6fb6', '#9cc5ea'], [12, '#3683d0', '#bddff8'],
  [16.4, '#3a6cb1', '#ecb07a'], [18.3, '#2a235a', '#dd6352'], [19.5, '#0a0d18', '#141a2c'], [22, '#0a0d18', '#141a2c'],
];
const skyAt = (t: number): [string, string] => {
  for (let i = 1; i < SKY.length; i++) {
    const a = SKY[i - 1], b = SKY[i];
    if (t <= b[0]) {
      const k = (t - a[0]) / (b[0] - a[0]);
      return [mix(a[1], b[1], k), mix(a[2], b[2], k)];
    }
  }
  return [SKY[0][1], SKY[0][2]];
};

const poly = (ctx: CanvasRenderingContext2D, v: Viewport, pts: P3[], fill?: string | CanvasGradient, stroke?: string, lw = 1) => {
  ctx.beginPath();
  pts.forEach((p, i) => {
    const [sx, sy] = P(v, ...p);
    if (i) ctx.lineTo(sx, sy);
    else ctx.moveTo(sx, sy);
  });
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
};
const rect = (x0: number, y0: number, x1: number, y1: number): P3[] => [[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]];
const line = (ctx: CanvasRenderingContext2D, v: Viewport, a: P3, b: P3, color: string, lw: number) => {
  const [ax, ay] = P(v, ...a), [bx, by] = P(v, ...b);
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.stroke();
};
const disc = (ctx: CanvasRenderingContext2D, v: Viewport, x: number, y: number, z: number, r: number, fill: string) => {
  const pts: P3[] = [];
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2;
    pts.push([x, y + r * Math.cos(a), z + r * Math.sin(a)]);
  }
  poly(ctx, v, pts, fill, 'rgba(0,0,0,0.45)', Math.max(1, v.u * 0.025));
};
const font = (px: number, weight = 800) => `${weight} ${Math.round(px)}px "Barlow Condensed", "Arial Narrow", sans-serif`;

/** Text painted on the floor (x along the floor's x axis). */
const floorText = (ctx: CanvasRenderingContext2D, v: Viewport, x: number, y: number, text: string, size: number, color: string) => {
  const [sx, sy] = P(v, x, y);
  ctx.save();
  ctx.transform(C, S, -C, S, sx, sy);
  ctx.scale(v.u / 100, v.u / 100);
  ctx.font = font(size * 100);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 0);
  ctx.restore();
};

/** Labels never drop below 11px, however small the floor is drawn. */
const MIN_PX = 11;
const tag = (ctx: CanvasRenderingContext2D, x: number, y: number, text: string, px: number, bg: string, fg: string) => {
  ctx.font = font(px);
  const w = ctx.measureText(text).width + px * 0.7, h = px * 1.25, cw = ctx.canvas.clientWidth || 1e4, ch = ctx.canvas.clientHeight || 1e4;
  x = clamp(x, w / 2 + 4, Math.max(w / 2 + 4, cw - w / 2 - 4)); // never cut off at the edge
  y = clamp(y, h / 2 + 4, Math.max(h / 2 + 4, ch - h / 2 - 4));
  ctx.fillStyle = bg;
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + px * 0.05);
};

/** The squat: 0 standing, 1 at the bottom, for whoever is under rack r's bar. */
const squat = (r: number, now: number) => 0.5 - 0.5 * Math.cos(now / 620 + r * 1.9);
const BAR_Z = 1.22, SQUAT_D = 0.36;

/** A power rack in two halves, so the lifter can stand between the back and front uprights. */
const rackHalf = (ctx: CanvasRenderingContext2D, v: Viewport, r: number, pad: PadState, now: number, front: boolean) => {
  const x = rackX(r), y = rackY(r), h = 2.2, ax = 0.55, ay = 0.4, lw = Math.max(1.3, v.u * 0.07), ink = PAL.ink;
  if (!front) {
    for (const ux of [x - ax, x + ax]) line(ctx, v, [ux, y - ay, 0], [ux, y - ay, h], ink, lw);
    line(ctx, v, [x - ax, y - ay, h], [x + ax, y - ay, h], ink, lw * 0.7);
    line(ctx, v, [x - ax, y - ay, h], [x - ax, y + ay, h], ink, lw * 0.7);
    line(ctx, v, [x + ax, y - ay, h], [x + ax, y + ay, h], ink, lw * 0.7);
    return;
  }
  line(ctx, v, [x - ax, y + ay, h], [x + ax, y + ay, h], ink, lw * 0.7);
  const z = pad.lift ? BAR_Z - SQUAT_D * squat(r, now) : BAR_Z;
  line(ctx, v, [x - 1.12, y, z], [x + 1.12, y, z], '#b4bac4', lw * 0.6);
  const plate = pad.lit ?? (pad.taken > 0.5 ? '#5a5f68' : PAL.plate);
  for (const [off, rr] of [[-0.88, 0.4], [-0.77, 0.32], [0.77, 0.32], [0.88, 0.4]] as const) disc(ctx, v, x + off, y, z, rr, plate);
  for (const ux of [x - ax, x + ax]) line(ctx, v, [ux, y + ay, 0], [ux, y + ay, h], ink, lw);
};

const drawPerson = (ctx: CanvasRenderingContext2D, v: Viewport, p: Person, now: number) => {
  const u = v.u, [sx, sy] = P(v, p.x, p.y), dz = p.rack != null ? -SQUAT_D * squat(p.rack, now) : 0;
  ctx.globalAlpha = p.a;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(sx, sy, u * 0.3, u * 0.15, 0, 0, Math.PI * 2);
  ctx.fill();
  if (p.you) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.5, u * 0.06);
    ctx.beginPath();
    ctx.ellipse(sx, sy, u * 0.52, u * 0.26, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  const [, by] = P(v, p.x, p.y, 0.12 + p.z), [, ty] = P(v, p.x, p.y, 1.0 + p.z + dz), [hx, hy] = P(v, p.x, p.y, 1.27 + p.z + dz);
  ctx.fillStyle = p.color;
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = Math.max(1, u * 0.035);
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(sx - u * 0.2, ty, u * 0.4, by - ty, u * 0.18);
  else ctx.rect(sx - u * 0.2, ty, u * 0.4, by - ty);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(hx, hy, u * 0.19, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (p.coach) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx - u * 0.05, ty + u * 0.2, u * 0.28, u * 0.34); // a clipboard
  }
  ctx.globalAlpha = 1;
};

/** A block of the investor view's revenue column: a translucent box from z0 to z1 in front of the rack. */
const block = (ctx: CanvasRenderingContext2D, v: Viewport, x: number, y: number, z0: number, z1: number, c: string) => {
  const s = 0.32, lw = Math.max(1, v.u * 0.025), edge = rgba('#000000', 0.35);
  poly(ctx, v, [[x - s, y + s, z0], [x + s, y + s, z0], [x + s, y + s, z1], [x - s, y + s, z1]], rgba(shade(c, -0.15), 0.82), edge, lw);
  poly(ctx, v, [[x + s, y - s, z0], [x + s, y + s, z0], [x + s, y + s, z1], [x + s, y - s, z1]], rgba(shade(c, -0.4), 0.82), edge, lw);
  poly(ctx, v, [[x - s, y - s, z1], [x + s, y - s, z1], [x + s, y + s, z1], [x - s, y + s, z1]], rgba(shade(c, 0.2), 0.9), edge, lw);
};
const COL_SCALE = 1 / 24; // metres of column per dollar


/** One frame of the floor. `now` (ms) only drives the lifting. `compact` (a phone) keeps only YOU and the door. */
export function drawRoom(ctx: CanvasRenderingContext2D, sc: Scene, v: Viewport, now: number, compact = false) {
  const u = v.u, lw = Math.max(1, u * 0.03), normal = sc.view === 'normal';

  // Slab edge, back walls with a strip of windows, and the floor.
  poly(ctx, v, [[0, ROOM_Y, 0], [ROOM_X, ROOM_Y, 0], [ROOM_X, ROOM_Y, -0.35], [0, ROOM_Y, -0.35]], PAL.slab);
  poly(ctx, v, [[ROOM_X, 0, 0], [ROOM_X, ROOM_Y, 0], [ROOM_X, ROOM_Y, -0.35], [ROOM_X, 0, -0.35]], '#060709');
  poly(ctx, v, [[0, 0, 0], [0, ROOM_Y, 0], [0, ROOM_Y, WALL_H], [0, 0, WALL_H]], PAL.wallSide, 'rgba(0,0,0,0.4)', lw);
  poly(ctx, v, [[0, 0, 0], [ROOM_X, 0, 0], [ROOM_X, 0, WALL_H], [0, 0, WALL_H]], PAL.wall, 'rgba(0,0,0,0.4)', lw);
  line(ctx, v, [0, ROOM_Y, WALL_H], [0, 0, WALL_H], PAL.wallTop, lw * 1.4);
  line(ctx, v, [0, 0, WALL_H], [ROOM_X, 0, WALL_H], PAL.wallTop, lw * 1.4);
  const [skyTop, skyBottom] = skyAt(sc.t);
  for (let p = 0; p < PODS.length; p++) {
    const x0 = podX0(p) + 0.4, x1 = podX0(p) + POD_W - 0.4, z0 = 1.55, z1 = 2.3;
    const [gx, gy0] = P(v, (x0 + x1) / 2, 0, z1), [, gy1] = P(v, (x0 + x1) / 2, 0, z0);
    const g = ctx.createLinearGradient(gx, gy0, gx, gy1);
    g.addColorStop(0, skyTop);
    g.addColorStop(1, skyBottom);
    poly(ctx, v, [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], g, '#2c3038', lw * 1.5);
    for (let x = x0 + 1.15; x < x1 - 0.4; x += 1.15) line(ctx, v, [x, 0, z0], [x, 0, z1], '#2c3038', lw * 1.5);
  }

  poly(ctx, v, rect(0, 0, ROOM_X, ROOM_Y), PAL.floor);
  for (let p = 0; p < PODS.length; p++) poly(ctx, v, rect(podX0(p), 0, podX0(p) + POD_W, POD_Y), PAL.podFloor);
  for (let x = 1; x < ROOM_X; x += 1) line(ctx, v, [x, POD_Y, 0], [x, ROOM_Y, 0], PAL.grid, 1);
  for (let y = POD_Y + 1; y < ROOM_Y; y += 1) line(ctx, v, [0, y, 0], [ROOM_X, y, 0], PAL.grid, 1);

  // Platforms, lit in the colour of whoever has the rack (red at a normal gym), numbered at the front edge.
  sc.pads.forEach((pd, r) => {
    const x = rackX(r), y0 = padY0(r), y1 = padY1(r), pts = rect(x - PAD_W / 2 + 0.05, y0, x + PAD_W / 2 - 0.05, y1), w = Math.max(1.5, u * 0.06);
    poly(ctx, v, pts, PAL.pad, PAL.padEdge, lw);
    if (pd.held > 0 && !pd.lit) {
      ctx.globalAlpha = pd.held;
      ctx.setLineDash([u * 0.22, u * 0.14]);
      poly(ctx, v, pts, rgba(COL.you, 0.2), COL.you, w);
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }
    if (pd.lit) poly(ctx, v, pts, rgba(pd.lit, 0.24 + 0.3 * pd.flash), pd.lit, w);
    else if (pd.taken > 0) {
      ctx.globalAlpha = pd.taken;
      poly(ctx, v, pts, rgba(COL.red, 0.34), COL.red, w);
      ctx.globalAlpha = 1;
    }
    floorText(ctx, v, x, y1 - 0.38, String(r + 1), 0.62, pd.lit || pd.taken > 0.5 ? 'rgba(255,255,255,0.8)' : PAL.paint);
    if (pd.focus) poly(ctx, v, rect(x - PAD_W / 2 - 0.08, y0 - 0.12, x + PAD_W / 2 + 0.08, y1 + 0.12), undefined, '#ffffff', Math.max(2, u * 0.08));
  });
  sc.pods.forEach((pb, p) => {
    if (pb.a <= 0) return;
    ctx.globalAlpha = pb.a;
    poly(ctx, v, rect(podX0(p) + 0.05, 0.08, podX0(p) + POD_W - 0.05, POD_Y - 0.05), rgba(COL.pod, 0.08), COL.pod, Math.max(2, u * 0.09));
    ctx.globalAlpha = 1;
  });
  for (let p = 0; p < PODS.length; p++) {
    line(ctx, v, [podX0(p), POD_Y, 0], [podX0(p) + POD_W, POD_Y, 0], '#2f343c', Math.max(1, u * 0.05));
    floorText(ctx, v, podMid(p), POD_Y + 0.75, `POD ${PODS[p]}`, 0.8, '#3d434d');
  }

  // Your phone at the door: a green pulse runs across the threshold.
  if (sc.unlock > 0) {
    const k = (now % 900) / 900, [cx, cy] = P(v, DOOR_X, ROOM_Y);
    ctx.globalAlpha = sc.unlock * (1 - k);
    ctx.strokeStyle = COL.you;
    ctx.lineWidth = Math.max(2, u * 0.08);
    ctx.beginPath();
    ctx.ellipse(cx, cy, u * (0.6 + 1.6 * k), u * (0.3 + 0.8 * k), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Racks (in two halves), people, revenue columns and the glass between pods, back to front.
  const inside = sc.people.filter((p) => p.y <= ROOM_Y), outside = sc.people.filter((p) => p.y > ROOM_Y);
  const items: { d: number; draw: () => void }[] = [
    ...sc.pads.flatMap((pd, r) => [
      { d: rackX(r) + rackY(r) - 0.05, draw: () => rackHalf(ctx, v, r, pd, now, false) },
      { d: rackX(r) + rackY(r) + 0.05, draw: () => rackHalf(ctx, v, r, pd, now, true) },
    ]),
    ...inside.map((p) => ({ d: p.x + p.y, draw: () => drawPerson(ctx, v, p, now) })),
    ...(sc.cols ?? []).map((segs, r) => ({
      d: colX(r) + colY(r),
      draw: () => {
        const top = segs.reduce((n, s) => n + (s.v > 0.05 ? s.v * COL_SCALE : 0), 0);
        // The rent line: what each rack has to earn a day to pay its share of the rent. It rings the
        // column: its back edges go behind the blocks, its front edges in front.
        const rz = RENT_PER_RACK_DAY * COL_SCALE, q = 0.42, met = top >= rz, x = colX(r), y = colY(r);
        const ring = met ? '#ffffff' : 'rgba(255,255,255,0.45)', rw = Math.max(1.2, v.u * (met ? 0.06 : 0.035));
        const [a, b, c, e]: P3[] = [[x - q, y - q, rz], [x + q, y - q, rz], [x + q, y + q, rz], [x - q, y + q, rz]];
        if (met) {
          line(ctx, v, e, a, ring, rw);
          line(ctx, v, a, b, ring, rw);
        }
        let z = 0;
        for (const s of segs) {
          if (s.v <= 0.05) continue;
          const z1 = z + s.v * COL_SCALE;
          block(ctx, v, x, y, z, z1, s.c);
          z = z1;
        }
        if (!met) poly(ctx, v, [a, b, c, e], undefined, ring, rw);
        else {
          line(ctx, v, b, c, ring, rw);
          line(ctx, v, c, e, ring, rw);
        }
      },
    })),
    // The glass between pods, in two panes so each sorts against its own row of racks.
    ...[1, 2].flatMap((p) => {
      const xb = podX0(p) - POD_GAP / 2, mid = PAD_Y0 + ROW_D - 0.15;
      return [[0, mid], [mid, POD_Y]].map(([ya, yb]) => ({
        d: xb + (ya + yb) / 2 - 0.4,
        draw: () => {
          poly(ctx, v, [[xb, ya, 0], [xb, yb, 0], [xb, yb, 2.2], [xb, ya, 2.2]], PAL.glass);
          line(ctx, v, [xb, ya, 2.2], [xb, yb, 2.2], PAL.glassEdge, lw * 1.5);
          if (yb === POD_Y) line(ctx, v, [xb, POD_Y, 0], [xb, POD_Y, 2.2], PAL.glassEdge, lw * 1.5);
        },
      }));
    }),
  ];
  items.sort((a, b) => a.d - b.d).forEach((it) => it.draw());

  // Low front walls, the door, its light and the phone reader.
  const fw = 0.34, edge = 'rgba(0,0,0,0.5)';
  poly(ctx, v, [[0, ROOM_Y, 0], [DOOR_X - DOOR_HALF, ROOM_Y, 0], [DOOR_X - DOOR_HALF, ROOM_Y, fw], [0, ROOM_Y, fw]], '#23262c', edge, lw);
  poly(ctx, v, [[DOOR_X + DOOR_HALF, ROOM_Y, 0], [ROOM_X, ROOM_Y, 0], [ROOM_X, ROOM_Y, fw], [DOOR_X + DOOR_HALF, ROOM_Y, fw]], '#23262c', edge, lw);
  poly(ctx, v, [[ROOM_X, 0, 0], [ROOM_X, ROOM_Y, 0], [ROOM_X, ROOM_Y, fw], [ROOM_X, 0, fw]], '#1f2227', edge, lw);
  const dc = sc.door, postW = Math.max(2, u * 0.09);
  if (dc) poly(ctx, v, rect(DOOR_X - DOOR_HALF, ROOM_Y - 0.14, DOOR_X + DOOR_HALF, ROOM_Y + 0.14), rgba(dc, 0.8));
  line(ctx, v, [DOOR_X - DOOR_HALF, ROOM_Y, 0], [DOOR_X - DOOR_HALF, ROOM_Y, 1.8], '#9aa0aa', postW);
  line(ctx, v, [DOOR_X + DOOR_HALF, ROOM_Y, 0], [DOOR_X + DOOR_HALF, ROOM_Y, 1.8], '#9aa0aa', postW);
  line(ctx, v, [DOOR_X - DOOR_HALF, ROOM_Y, 1.8], [DOOR_X + DOOR_HALF, ROOM_Y, 1.8], dc ?? '#9aa0aa', postW * (dc ? 1.7 : 1));
  if (!normal) {
    const [kx, ky] = P(v, DOOR_X + DOOR_HALF + 0.3, ROOM_Y, 1.15);
    const on = sc.unlock > 0 ? COL.you : dc ? rgba(dc, 1) : '#4a505a';
    if (sc.unlock > 0) {
      ctx.fillStyle = rgba(COL.you, 0.35 * sc.unlock);
      ctx.beginPath();
      ctx.arc(kx, ky, u * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#121418';
    ctx.fillRect(kx - u * 0.14, ky - u * 0.22, u * 0.28, u * 0.44);
    ctx.fillStyle = on;
    ctx.fillRect(kx - u * 0.09, ky - u * 0.16, u * 0.18, u * 0.32);
  }
  outside.sort((a, b) => a.x + a.y - (b.x + b.y)).forEach((p) => drawPerson(ctx, v, p, now));

  // Labels on top: a pod booking, then the scene's own tags. A phone keeps only YOU and the door.
  if (!compact) {
    sc.pods.forEach((pb, p) => {
      if (pb.a <= 0 || !pb.label || normal) return;
      const [lx, ly] = P(v, podMid(p), COACH_Y, 3.1);
      ctx.globalAlpha = pb.a;
      tag(ctx, lx, ly, pb.label, Math.max(MIN_PX, u * 0.44) * pop(pb.a), COL.pod, '#121315');
      ctx.globalAlpha = 1;
    });
  }
  for (const tg of sc.tags) {
    if (tg.a <= 0 || (compact && !tg.essential)) continue;
    const [tx, ty] = P(v, tg.x, tg.y, tg.z);
    ctx.globalAlpha = tg.a;
    tag(ctx, tx, ty, tg.text, Math.max(MIN_PX, u * tg.size) * (tg.pop != null ? pop(tg.pop) : 1), tg.bg, tg.fg);
    ctx.globalAlpha = 1;
  }
}
