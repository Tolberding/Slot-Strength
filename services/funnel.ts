import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { MEMBER_RACKS_PER_WINDOW, type PlanDays } from '../lib/rates';

/** The database enum. Flex is no longer sold as a membership (midday is booked by the hour). */
export type SlotWindow = 'sunrise' | 'flex' | 'sunset';
export type MemberWindow = Exclude<SlotWindow, 'flex'>;

/**
 * Member racks held per window, by plan. A 3-day (Mon/Wed/Fri) and a 2-day (Tue/Thu) member
 * share one rack, so racks taken = five + max(three, two).
 */
export interface RackCount {
  slot: MemberWindow;
  five: number;
  three: number;
  two: number;
  capacity: number;
  waitlist: number;
}

export const racksTaken = (c: RackCount) => c.five + Math.max(c.three, c.two);

export const fitsPlan = (c: RackCount, days: PlanDays) => {
  const five = c.five + (days === 5 ? 1 : 0), three = c.three + (days === 3 ? 1 : 0), two = c.two + (days === 2 ? 1 : 0);
  return five + Math.max(three, two) <= (c.capacity || MEMBER_RACKS_PER_WINDOW);
};

export type ReserveResult =
  | { status: 'founding'; rack: number }
  | { status: 'waitlist'; position: number }
  | { status: 'duplicate' };

export type AppKind = 'lifter' | 'trainer';

export class FunnelNotConfiguredError extends Error {
  constructor() {
    super('Signups are not connected yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local.');
  }
}

let client: SupabaseClient | null | undefined;

const getClient = (): SupabaseClient => {
  if (client === undefined) {
    const url = import.meta.env.VITE_SUPABASE_URL;
    const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    client = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  }
  if (!client) throw new FunnelNotConfiguredError();
  return client;
};

export const isFunnelConfigured = (): boolean =>
  Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);

/** Where the visitor came from (?src=deck, ?src=ig ...), so you can see which channel converts. */
const source = (): string | null => {
  try {
    return new URLSearchParams(window.location.search).get('src')?.slice(0, 120) || null;
  } catch {
    return null;
  }
};

const friendly = (message: string): Error =>
  new Error(
    /check constraint|violates/i.test(message)
      ? 'Please check your name and email and try again.'
      : 'Something went wrong on our side. Please try again in a minute.',
  );

export const fetchRackCounts = async (): Promise<RackCount[]> => {
  const { data, error } = await getClient().rpc('member_rack_counts');
  if (error) throw friendly(error.message);
  return (data ?? []) as RackCount[];
};

export const reserveMemberRack = async (input: {
  name: string;
  email: string;
  slot: MemberWindow;
  days: PlanDays;
  wouldPay: boolean;
  note?: string;
}): Promise<ReserveResult> => {
  const { data, error } = await getClient().rpc('reserve_member_rack', {
    p_name: input.name,
    p_email: input.email,
    p_slot: input.slot,
    p_days: input.days,
    p_would_pay: input.wouldPay,
    p_note: input.note ?? null,
    p_source: source(),
  });
  if (error) throw friendly(error.message);
  const row = Array.isArray(data) ? data[0] : data;
  if (row?.status === 'founding') return { status: 'founding', rack: row.rack };
  if (row?.status === 'waitlist') return { status: 'waitlist', position: row.waitlist_position };
  return { status: 'duplicate' };
};

/** App early access: lifters (hourly bookings) and trainers (racks, pods, monthly blocks). */
export const joinAppWaitlist = async (input: {
  kind: AppKind;
  email: string;
  name?: string;
  business?: string;
  times: string[];
  weekly?: string;
  maxPeakPrice?: number;
  wants?: string[];
}): Promise<void> => {
  const { error } = await getClient().rpc('join_app_waitlist', {
    p_kind: input.kind,
    p_email: input.email,
    p_name: input.name?.trim() || null,
    p_business: input.business?.trim() || null,
    p_times: input.times,
    p_weekly: input.weekly ?? null,
    p_max_peak_price: input.maxPeakPrice ?? null,
    p_wants: input.wants ?? [],
    p_source: source(),
  });
  if (error) throw friendly(error.message);
};

export const requestInvestorInfo = async (input: {
  name: string;
  email: string;
  firm?: string;
  interest: 'deck' | 'meeting' | 'both';
  note?: string;
}): Promise<void> => {
  const { error } = await getClient().rpc('request_investor_info', {
    p_name: input.name,
    p_email: input.email,
    p_firm: input.firm ?? null,
    p_interest: input.interest,
    p_note: input.note ?? null,
    p_source: source(),
  });
  if (error) throw friendly(error.message);
};

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
