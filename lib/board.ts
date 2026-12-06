/*
 * The homepage booking board: one sample day of the whole gym (12 racks in 3 pods, 5 AM to 10 PM),
 * the same day run as a normal first-come gym, and the numbers behind it.
 *
 * The sample day is drawn from the mid-case model (reports/business-model-comparison, Hybrid):
 * members hold 8 of 12 racks at Sunrise and Sunset on weekdays (pods B and C), and every other
 * rack-hour is sold in the app at the posted price, booked at roughly the model's hourly demand.
 * It is seeded, so every visitor sees the same day.
 */

import { CLOSE_HOUR, OPEN_HOUR, PLANS, PRIME, TIERS, tierAt, type PlanDays, type Tier } from './rates';

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
export const HOURS = Array.from({ length: CLOSE_HOUR - OPEN_HOUR }, (_, i) => OPEN_HOUR + i);
export const PODS = ['A', 'B', 'C'] as const;
export const RACKS = 12;
export const RACKS_PER_POD = 4;
export const RACK_HOURS = RACKS * HOURS.length; // 204 a day

export const isWeekend = (d: number) => d >= 5;
export const podOf = (r: number) => Math.floor(r / RACKS_PER_POD);
export const rackName = (r: number) => `Rack ${r + 1}`;
export const podName = (r: number) => `Pod ${PODS[podOf(r)]}`;

export type MemberWindow = (typeof PRIME)[number]['id'];

export type Cell =
  | { kind: 'open'; tier: Tier; price: number }
  | { kind: 'booked'; tier: Tier; price: number }
  | { kind: 'member'; window: MemberWindow; first: boolean }
  | { kind: 'pod'; tier: Tier; price: number };

/** A trainer or small group with a whole pod for an hour. */
export interface PodBooking { day: number; pod: number; h: number; who: string }
export const POD_BOOKINGS: PodBooking[] = [
  { day: 1, pod: 2, h: 12, who: 'Trainer' },
  { day: 3, pod: 2, h: 12, who: 'Trainer' },
  { day: 4, pod: 2, h: 15, who: 'Team practice' },
  { day: 5, pod: 1, h: 9, who: 'Small group' },
  { day: 5, pod: 1, h: 10, who: 'Small group' },
];

/**
 * The shape of hourly demand by price tier, from the model's hybrid (peak 25.2%, shoulder 17.2%,
 * off-peak 5.3%). Bookings can run into a second hour, so the chance of a new booking starting is set
 * a little lower. Each demand level scales it (DEMAND[...].k) to land on the model's utilization.
 */
const UTIL: Record<Tier, number> = { peak: 0.252, shoulder: 0.172, offpeak: 0.053 };

/**
 * The investor view's stress test: the same week at three levels of hourly demand. `util` is the
 * model's hourly utilization: rack-hours booked in the app (pods included) as a share of all
 * rack-hours, members' included. `k` scales the booking draw so the seven sample days average
 * exactly that (5.81%, 15.48%, 24.93%; tuned with buildDay). Members are the same in all three, and
 * each level only adds bookings to the one below it, so switching never reshuffles the board.
 *
 * `month` is the model's steady-state month at that utilization, underwriting case (no no-show,
 * late-cancel or overstay fees counted): reports/business-model-comparison, Hybrid C UW. Plan is the
 * report's own column; break-even and busy re-run the model at 5.8% and 25%. Money in = member dues + app and pod bookings (tax-inclusive); money out = rent +
 * everything else (sales tax, card fees, acquisition, cleaning, utilities, insurance, software, other).
 */
export type Demand = 'breakeven' | 'plan' | 'busy';
export interface Month { members: number; app: number; rent: number; other: number }
export const DEMAND: Record<Demand, { label: string; util: number; k: number; month: Month }> = {
  breakeven: { label: 'Break-even', util: 5.8, k: 0.47, month: { members: 4858, app: 4392, rent: 3150, other: 6080 } },
  plan: { label: 'Plan', util: 15.5, k: 1.21, month: { members: 4858, app: 12291, rent: 3150, other: 9064 } }, // results.md, C UW: +$4,935
  busy: { label: 'Busy', util: 25, k: 2.037, month: { members: 4858, app: 20120, rent: 3150, other: 12031 } },
};
export const netOf = (m: Month) => m.members + m.app - m.rent - m.other;
/** Members at plan: 22 of them, 640 prepaid rack-hours a month. */
export const MEMBER_HOUR = 4858 / 640;

/** Rent is $3,150 a month in the model: about $104 a day, $8.63 per rack. */
export const RENT_MONTH = 3150;
export const RENT_PER_RACK_DAY = RENT_MONTH / (365 / 12) / 12;
const SECOND_HOUR = 0.3;
const startRate = (t: Tier) => UTIL[t] / (1 + SECOND_HOUR);

/** The open rack the board suggests you claim: Rack 4 in Pod A, at 7 AM (9 AM on a weekend). */
export const suggestFor = (d: number) => ({ r: 3, h: isWeekend(d) ? 9 : 7 });

/** Members hold pods B and C in a prime window; pod A stays in the app. */
export const isMemberRack = (r: number) => r >= RACKS_PER_POD;

/** Pod bookings on a day. At break-even demand nobody books a whole pod. */
export const podsFor = (d: number, demand: Demand = 'plan') => (demand === 'breakeven' ? [] : POD_BOOKINGS.filter((p) => p.day === d));

const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const memberWindowAt = (d: number, h: number) =>
  isWeekend(d) ? null : PRIME.find((w) => h >= w.h0 && h < w.h1) ?? null;

const cache = new Map<string, Cell[][]>();
/** One seeded draw per cell, so a booking doesn't depend on the cells drawn before it. */
const draw = (d: number, r: number, i: number, salt: number) => rng(20261205 + d * 7919 + r * 104729 + i * 15487 + salt * 7727)();

/** The sample day: cells[rack][hour index]. */
export function dayBoard(d: number, demand: Demand = 'plan'): Cell[][] {
  const key = `${d}:${demand}`, hit = cache.get(key);
  if (hit) return hit;
  const cells = buildDay(d, DEMAND[demand].k, podsFor(d, demand));
  cache.set(key, cells);
  return cells;
}

/** One day at booking scale k (uncached; the demand levels' k values were tuned with it). */
export function buildDay(d: number, k: number, booked: PodBooking[]): Cell[][] {
  const weekend = isWeekend(d);
  const sug = suggestFor(d);
  const cells: Cell[][] = Array.from({ length: RACKS }, () => []);
  HOURS.forEach((h, i) => {
    const tier = tierAt(h, weekend), win = memberWindowAt(d, h);
    const pods = booked.filter((p) => p.h === h).map((p) => p.pod);
    for (let r = 0; r < RACKS; r++) {
      if (win && isMemberRack(r)) cells[r][i] = { kind: 'member', window: win.id, first: h === win.h0 };
      else if (pods.includes(podOf(r))) cells[r][i] = { kind: 'pod', tier, price: TIERS[tier].pod };
      else cells[r][i] = { kind: 'open', tier, price: TIERS[tier].rack };
    }
  });
  // App bookings, some running two hours.
  HOURS.forEach((h, i) => {
    for (let r = 0; r < RACKS; r++) {
      const c = cells[r][i];
      if (c.kind !== 'open' || (r === sug.r && h === sug.h) || draw(d, r, i, 1) >= startRate(c.tier) * k) continue;
      cells[r][i] = { ...c, kind: 'booked' };
      const n = cells[r][i + 1];
      if (n?.kind === 'open' && !(r === sug.r && h + 1 === sug.h) && draw(d, r, i, 2) < SECOND_HOUR) cells[r][i + 1] = { ...n, kind: 'booked' };
    }
  });
  return cells;
}

/** What one day earns and fills. Pods count once per pod-hour, at the whole-pod price, and as 4 rack-hours. */
export function dayStats(cells: Cell[][], yours?: { r: number; i: number } | null) {
  let member = 0, app = 0, pod = 0, open = 0, appRev = 0, podRev = 0;
  const byHour = HOURS.map(() => 0);
  HOURS.forEach((_, i) => {
    const podsSeen = new Set<number>();
    for (let r = 0; r < RACKS; r++) {
      const c = cells[r][i];
      const mine = yours && yours.r === r && yours.i === i && c.kind === 'open';
      if (c.kind === 'member') member++;
      else if (c.kind === 'booked' || mine) {
        app++;
        appRev += c.price;
        byHour[i] += c.price;
      } else if (c.kind === 'pod') {
        pod++;
        if (!podsSeen.has(podOf(r))) {
          podsSeen.add(podOf(r));
          podRev += c.price;
          byHour[i] += c.price;
        }
      } else open++;
    }
  });
  return { member, app, pod, open, booked: member + app + pod, appRev, podRev, byHour };
}

/** Racks open to book in one hour of the sample day. */
export const openAt = (cells: Cell[][], i: number) => cells.reduce((n, row) => n + (row[i].kind === 'open' ? 1 : 0), 0);

/* ---- The same day at a normal, first-come gym of the same size ---- */

type Keys = [number, number][];
const interp = (k: Keys, x: number) => {
  if (x <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (x <= k[i][0]) {
      const [x0, y0] = k[i - 1], [x1, y1] = k[i];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return k[k.length - 1][1];
};
// People who want a rack, per four racks. Weekdays crowd before and after work; weekends mid-morning.
const CROWD_WEEKDAY: Keys = [
  [5, 3], [5.5, 8], [6, 15], [6.5, 21], [7, 24], [7.5, 23], [8, 15], [8.5, 8], [9, 4], [11, 3], [12, 6], [13, 4],
  [14.5, 3], [16, 8], [16.5, 15], [17, 21], [17.5, 24], [18, 24], [18.5, 20], [19, 13], [19.5, 8], [20, 5], [22, 2],
];
const CROWD_WEEKEND: Keys = [[5, 1], [7, 4], [8, 9], [9, 16], [10, 20], [11, 18], [12, 12], [13, 9], [15, 7], [17, 5], [19, 3], [22, 1]];
// Which racks fill first, so taken racks are spread across the room.
export const FILL_ORDER = [3, 7, 0, 10, 5, 1, 8, 11, 2, 6, 9, 4];

/** Minutes a newcomer waits once every rack is taken. */
const waitFor = (perFour: number) => (perFour <= 5 ? 0 : Math.min(45, Math.max(5, Math.round(((perFour - 4) * 1.5) / 5) * 5)));

/** Of everyone in the gym, about this share is on a rack at any moment; the rest warm up, rest or wait. */
const ON_RACK = 0.45;

/** People who want a rack, per four racks, at clock time t (hours, fractional). */
export const crowdAt = (d: number, t: number) => interp(isWeekend(d) ? CROWD_WEEKEND : CROWD_WEEKDAY, t);

/** The crowd at a moment: racks taken (fractional, for the room's walk-ins) and the wait. */
export function normalNow(d: number, t: number) {
  const perFour = crowdAt(d, t), taken = Math.min(RACKS, perFour * 3 * ON_RACK);
  return { perFour, taken, wait: Math.round(taken) >= RACKS ? waitFor(perFour) : 0 };
}

export function normalAt(d: number, h: number) {
  const n = normalNow(d, h + 0.5), taken = Math.round(n.taken);
  return { taken, wait: n.wait };
}
export const normalTaken = (d: number, h: number, r: number) => FILL_ORDER.indexOf(r) < normalAt(d, h).taken;

/* ---- Helpers for the sign-up forms ---- */

/** The cheapest member plan that includes this weekday: Tue/Thu is the 2-day plan, Mon/Wed/Fri the 3-day. */
export const planFor = (d: number) => PLANS.find((p) => p.days === ((d === 1 || d === 3 ? 2 : 3) as PlanDays))!;

/** The app sign-up's "When would you book?" answer for an hour. */
export const timesFor = (d: number, h: number): string[] => {
  if (isWeekend(d)) return ['weekend'];
  if (h < 8) return ['early'];
  if (h >= 11 && h < 14) return ['midday'];
  if (h >= 16 && h < 20) return ['evening'];
  if (h >= 20) return ['late'];
  return [];
};

export const shortHour = (h: number) => `${((h + 11) % 12) + 1}${h >= 12 ? 'p' : 'a'}`;
export const clock = (h: number, m = 0) => `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
