-- Slot Strength funnel: founding-member reservations, member waitlist, investor requests.
--
-- Visitors (the anon / publishable key) never touch the tables directly. They can only
-- call the three functions at the bottom, which validate input, enforce the 4-seats-per-
-- window cap, and return nothing but the visitor's own result plus seat counts.
-- Read the signups in the Supabase dashboard or with the service role.

create type public.slot_window as enum ('sunrise', 'flex', 'sunset');

-- Founding members: the first 4 per window (12 total). Anyone past the cap in a window
-- is stored as 'waitlist' for that window, so demand beyond capacity is still measured.
create table public.founding_reservations (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  name         text not null check (char_length(name) between 1 and 120),
  email        text not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  slot         public.slot_window not null,
  status       text not null check (status in ('founding', 'waitlist')),
  would_pay    boolean not null,          -- ticked "I'd pay the monthly rate when we open"
  note         text check (char_length(note) <= 1000),
  source       text check (char_length(source) <= 120),
  unique (email, slot)
);

-- Members: general interest once founding seats are gone, or people not ready to commit.
create table public.member_waitlist (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  email        text not null unique check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  preferred    public.slot_window,        -- null = any window
  source       text check (char_length(source) <= 120)
);

create table public.investor_requests (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  name         text not null check (char_length(name) between 1 and 120),
  email        text not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  firm         text check (char_length(firm) <= 160),
  interest     text check (interest in ('deck', 'meeting', 'both')),
  note         text check (char_length(note) <= 2000),
  source       text check (char_length(source) <= 120)
);

-- RLS on, no policies: the tables are closed to anon and authenticated roles.
alter table public.founding_reservations enable row level security;
alter table public.member_waitlist       enable row level security;
alter table public.investor_requests     enable row level security;

-- Public seat counts (no personal data).
create or replace function public.seat_counts()
returns table (slot public.slot_window, taken int, capacity int, waitlist int)
language sql
stable
security definer
set search_path = public
as $$
  select w.slot,
         least(count(r.*) filter (where r.status = 'founding'), 4)::int,
         4,
         count(r.*) filter (where r.status = 'waitlist')::int
  from unnest(enum_range(null::public.slot_window)) as w(slot)
  left join public.founding_reservations r on r.slot = w.slot
  group by w.slot
  order by w.slot;
$$;

-- Claim a founding seat. Returns 'founding' + seat number, 'waitlist' + position, or
-- 'duplicate' if this email already holds a place in that window.
create or replace function public.reserve_founding_seat(
  p_name text, p_email text, p_slot public.slot_window, p_would_pay boolean,
  p_note text default null, p_source text default null
)
returns table (status text, seat int, waitlist_position int)
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(p_email));
  v_taken int;
  v_status text;
begin
  -- Serialise claims per window so two people can't take seat 4 at once.
  perform pg_advisory_xact_lock(hashtext('slot:' || p_slot::text));

  -- Columns are always qualified (r.status): the OUT column "status" would otherwise be ambiguous.
  if exists (select 1 from founding_reservations r where r.email = v_email and r.slot = p_slot) then
    return query select 'duplicate'::text, null::int, null::int;
    return;
  end if;

  select count(*) into v_taken from founding_reservations r where r.slot = p_slot and r.status = 'founding';
  v_status := case when v_taken < 4 then 'founding' else 'waitlist' end;

  insert into founding_reservations (name, email, slot, status, would_pay, note, source)
  values (trim(p_name), v_email, p_slot, v_status, p_would_pay, nullif(trim(p_note), ''), p_source);

  if v_status = 'founding' then
    return query select v_status, v_taken + 1, null::int;
  else
    return query select v_status, null::int,
      (select count(*)::int from founding_reservations r where r.slot = p_slot and r.status = 'waitlist');
  end if;
end;
$$;

create or replace function public.join_member_waitlist(
  p_email text, p_preferred public.slot_window default null, p_source text default null
)
returns text
language plpgsql
volatile
security definer
set search_path = public
as $$
begin
  insert into member_waitlist (email, preferred, source)
  values (lower(trim(p_email)), p_preferred, p_source)
  on conflict (email) do update set preferred = coalesce(excluded.preferred, member_waitlist.preferred);
  return 'ok';
end;
$$;

create or replace function public.request_investor_info(
  p_name text, p_email text, p_firm text default null, p_interest text default 'deck',
  p_note text default null, p_source text default null
)
returns text
language plpgsql
volatile
security definer
set search_path = public
as $$
begin
  insert into investor_requests (name, email, firm, interest, note, source)
  values (trim(p_name), lower(trim(p_email)), nullif(trim(p_firm), ''), p_interest, nullif(trim(p_note), ''), p_source);
  return 'ok';
end;
$$;

-- Only these functions are callable by the public role.
revoke all on function public.seat_counts()                                                        from public;
revoke all on function public.reserve_founding_seat(text, text, public.slot_window, boolean, text, text) from public;
revoke all on function public.join_member_waitlist(text, public.slot_window, text)                 from public;
revoke all on function public.request_investor_info(text, text, text, text, text, text)            from public;
grant execute on function public.seat_counts()                                                        to anon, authenticated;
grant execute on function public.reserve_founding_seat(text, text, public.slot_window, boolean, text, text) to anon, authenticated;
grant execute on function public.join_member_waitlist(text, public.slot_window, text)                 to anon, authenticated;
grant execute on function public.request_investor_info(text, text, text, text, text, text)            to anon, authenticated;
