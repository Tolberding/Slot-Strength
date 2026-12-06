/*
 * The hybrid model's posted prices, in one place for the board, the rates section and the forms.
 * Members keep a rack in a prime window (Sunrise 6–8 AM, Sunset 5–7 PM, weekdays). Every other
 * rack-hour is sold in the app. Prices are before Kansas sales tax (9.35%).
 * Sources: reports/business-model-comparison (Hybrid, 16 of 24 prime lanes reserved) and
 * research_notes/On-demand rental model/00_model_inputs.md (mid case).
 */

export const OPEN_HOUR = 5;
export const CLOSE_HOUR = 22;

/** Who holds a rack: the colour is the same on the board, the rates section and the forms. */
export const KIND = {
  member: { name: 'Member', color: '#3d6bff' },
  app: { name: 'By the hour', color: '#1fae5b' },
  pod: { name: 'Trainer or pod', color: '#f2c014' },
} as const;
export type Kind = keyof typeof KIND;

export type Tier = 'peak' | 'shoulder' | 'offpeak';
export const TIERS: Record<Tier, { name: string; rack: number; pod: number }> = {
  peak: { name: 'Peak', rack: 16, pod: 55 },
  shoulder: { name: 'Shoulder', rack: 12, pod: 40 },
  offpeak: { name: 'Off-peak', rack: 9, pod: 30 },
};

// Hour (start) -> tier, as in the comparison model.
const WEEKDAY: Record<number, Tier> = {
  5: 'shoulder', 6: 'peak', 7: 'peak', 8: 'shoulder', 9: 'offpeak', 10: 'offpeak', 11: 'shoulder', 12: 'shoulder',
  13: 'offpeak', 14: 'offpeak', 15: 'shoulder', 16: 'peak', 17: 'peak', 18: 'peak', 19: 'shoulder', 20: 'shoulder', 21: 'offpeak',
};
const WEEKEND: Record<number, Tier> = {
  5: 'offpeak', 6: 'offpeak', 7: 'shoulder', 8: 'peak', 9: 'peak', 10: 'peak', 11: 'peak', 12: 'shoulder', 13: 'shoulder',
  14: 'shoulder', 15: 'shoulder', 16: 'shoulder', 17: 'offpeak', 18: 'offpeak', 19: 'offpeak', 20: 'offpeak', 21: 'offpeak',
};
export const tierAt = (hour: number, weekend = false): Tier => (weekend ? WEEKEND : WEEKDAY)[Math.floor(hour)] ?? 'offpeak';

/** Member windows: the prime lanes. Two thirds of their racks are held for members. */
export const PRIME = [
  { id: 'sunrise', name: 'Sunrise', h0: 6, h1: 8, hours: '6–8 AM' },
  { id: 'sunset', name: 'Sunset', h0: 17, h1: 19, hours: '5–7 PM' },
] as const;
export const primeAt = (hour: number) => PRIME.find((w) => hour >= w.h0 && hour < w.h1) ?? null;
export const MEMBER_RACKS_PER_WINDOW = 8; // of 12 racks; the other 4 stay in the app at peak price

export type PlanDays = 5 | 3 | 2;
export const PLANS: { days: PlanDays; label: string; when: string; price: number }[] = [
  { days: 5, label: '5 days', when: 'Mon–Fri', price: 300 },
  { days: 3, label: '3 days', when: 'Mon, Wed, Fri', price: 210 },
  { days: 2, label: '2 days', when: 'Tue, Thu', price: 150 },
];

export const TRAINER = { rackHour: 22, monthlyBlock: 450 };

export const RULES = [
  { k: 'Prepay to book', v: 'Every booking is paid in the app. Your phone opens the door for your hour.' },
  { k: 'Cancel free up to 2 hours before', v: 'Inside 2 hours, half the price is kept.' },
  { k: 'No-show pays in full', v: 'The rack goes back on the app for someone on the waitlist.' },
  { k: 'Overstay $10', v: 'The next person has the rack on the hour.' },
];

export const fmtHour = (h: number) => `${((h + 11) % 12) + 1} ${h >= 12 && h < 24 ? 'PM' : 'AM'}`;
