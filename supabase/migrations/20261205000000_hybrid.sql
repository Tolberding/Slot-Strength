-- Hybrid model: members hold racks in the two prime windows; every other hour is sold in the app.
--
-- 1. Member racks: Sunrise and Sunset only, 8 member racks per window (of 12), sold as
--    5-day (Mon–Fri), 3-day (Mon/Wed/Fri) or 2-day (Tue/Thu) plans. A 3-day and a 2-day member
--    share one rack, so a window is full when five + max(three, two) = 8.
-- 2. App early access: lifters (hourly bookings) and trainers (racks, whole pods, monthly blocks),
--    with the times they'd book and a price-test answer.
--
-- Additive only: the first migration's tables and functions stay; the site stops calling
-- seat_counts / reserve_founding_seat / join_member_waitlist.

alter table public.founding_reservations
  add column if not exists days smallint not null default 5 check (days in (2, 3, 5));

-- Racks taken per prime window, by plan (no personal data).
create or replace function public.member_rack_counts()
returns table (slot public.slot_window, five int, three int, two int, capacity int, waitlist int)
language sql
stable
security definer
set search_path = public
as $$
  select w.slot,
         count(r.*) filter (where r.status = 'founding' and r.days = 5)::int,
         count(r.*) filter (where r.status = 'founding' and r.days = 3)::int,
         count(r.*) filter (where r.status = 'founding' and r.days = 2)::int,
         8,
         count(r.*) filter (where r.status = 'waitlist')::int
  from unnest(array['sunrise', 'sunset']::public.slot_window[]) as w(slot)
  left join public.founding_reservations r on r.slot = w.slot
  group by w.slot
  order by w.slot;
$$;

-- Hold a member rack. Returns 'founding' + the window's rack count after this hold,
-- 'waitlist' + position, or 'duplicate' if this email already holds a place in that window.
create or replace function public.reserve_member_rack(
  p_name text, p_email text, p_slot public.slot_window, p_days int, p_would_pay boolean,
  p_note text default null, p_source text default null
)
returns table (status text, rack int, waitlist_position int)
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(p_email));
  v_five int; v_three int; v_two int;
  v_status text;
begin
  if p_slot = 'flex' then
    raise exception 'Member racks are sold at Sunrise and Sunset only' using errcode = '23514';
  end if;
  if p_days not in (2, 3, 5) then
    raise exception 'Plan must be 2, 3 or 5 days' using errcode = '23514';
  end if;

  perform pg_advisory_xact_lock(hashtext('slot:' || p_slot::text));

  if exists (select 1 from founding_reservations r where r.email = v_email and r.slot = p_slot) then
    return query select 'duplicate'::text, null::int, null::int;
    return;
  end if;

  select count(*) filter (where r.days = 5), count(*) filter (where r.days = 3), count(*) filter (where r.days = 2)
    into v_five, v_three, v_two
    from founding_reservations r where r.slot = p_slot and r.status = 'founding';

  v_five  := v_five  + (p_days = 5)::int;
  v_three := v_three + (p_days = 3)::int;
  v_two   := v_two   + (p_days = 2)::int;
  v_status := case when v_five + greatest(v_three, v_two) <= 8 then 'founding' else 'waitlist' end;

  insert into founding_reservations (name, email, slot, status, would_pay, note, source, days)
  values (trim(p_name), v_email, p_slot, v_status, p_would_pay, nullif(trim(p_note), ''), p_source, p_days);

  if v_status = 'founding' then
    return query select v_status, v_five + greatest(v_three, v_two), null::int;
  else
    return query select v_status, null::int,
      (select count(*)::int from founding_reservations r where r.slot = p_slot and r.status = 'waitlist');
  end if;
end;
$$;

create table if not exists public.app_waitlist (
  id              bigint generated always as identity primary key,
  created_at      timestamptz not null default now(),
  kind            text not null check (kind in ('lifter', 'trainer')),
  email           text not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  name            text check (char_length(name) <= 120),
  business        text check (char_length(business) <= 160),
  times           text[] not null default '{}'
                  check (times <@ array['early', 'midday', 'evening', 'late', 'weekend']),
  weekly          text check (char_length(weekly) <= 20),       -- visits/week (lifter) or client sessions/week (trainer)
  max_peak_price  smallint check (max_peak_price between 0 and 100), -- price test: most they'd pay for a peak rack-hour
  wants           text[] not null default '{}'
                  check (wants <@ array['rack', 'pod', 'block']),
  source          text check (char_length(source) <= 120),
  unique (email, kind)
);
alter table public.app_waitlist enable row level security;

create or replace function public.join_app_waitlist(
  p_kind text, p_email text, p_name text default null, p_business text default null,
  p_times text[] default '{}', p_weekly text default null, p_max_peak_price int default null,
  p_wants text[] default '{}', p_source text default null
)
returns text
language plpgsql
volatile
security definer
set search_path = public
as $$
begin
  insert into app_waitlist (kind, email, name, business, times, weekly, max_peak_price, wants, source)
  values (p_kind, lower(trim(p_email)), nullif(trim(p_name), ''), nullif(trim(p_business), ''),
          coalesce(p_times, '{}'), p_weekly, p_max_peak_price, coalesce(p_wants, '{}'), p_source)
  on conflict (email, kind) do update set
    name = coalesce(excluded.name, app_waitlist.name),
    business = coalesce(excluded.business, app_waitlist.business),
    times = excluded.times,
    weekly = coalesce(excluded.weekly, app_waitlist.weekly),
    max_peak_price = coalesce(excluded.max_peak_price, app_waitlist.max_peak_price),
    wants = excluded.wants;
  return 'ok';
end;
$$;

revoke all on function public.member_rack_counts()                                                          from public;
revoke all on function public.reserve_member_rack(text, text, public.slot_window, int, boolean, text, text) from public;
revoke all on function public.join_app_waitlist(text, text, text, text, text[], text, int, text[], text)    from public;
grant execute on function public.member_rack_counts()                                                          to anon, authenticated;
grant execute on function public.reserve_member_rack(text, text, public.slot_window, int, boolean, text, text) to anon, authenticated;
grant execute on function public.join_app_waitlist(text, text, text, text, text[], text, int, text[], text)    to anon, authenticated;
