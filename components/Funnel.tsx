import React, { useCallback, useEffect, useId, useState } from 'react';
import {
  EMAIL_RE,
  fetchRackCounts,
  fitsPlan,
  isFunnelConfigured,
  joinAppWaitlist,
  racksTaken,
  requestInvestorInfo,
  reserveMemberRack,
  type AppKind,
  type MemberWindow,
  type RackCount,
  type ReserveResult,
} from '../services/funnel';
import { KIND, MEMBER_RACKS_PER_WINDOW, PLANS, PRIME, TIERS, TRAINER, type PlanDays } from '../lib/rates';

export type FunnelPath = 'founding' | 'hourly' | 'trainer' | 'investor';

/** What the homepage board already knows when it sends someone here: the window, days or hour they picked. */
export interface FunnelPreset {
  window?: MemberWindow;
  days?: PlanDays;
  times?: string[];
}

interface FunnelProps {
  id?: string;
  path: FunnelPath;
  onPathChange: (path: FunnelPath) => void;
  preset: FunnelPreset;
}

const PATHS: { id: FunnelPath; title: string; blurb: string }[] = [
  { id: 'founding', title: 'Member rack', blurb: `Your rack at Sunrise or Sunset, every week. From $${PLANS[2].price}/mo.` },
  { id: 'hourly', title: 'By the hour', blurb: `Early access to the app. Open racks from $${TIERS.offpeak.rack}/hr.` },
  { id: 'trainer', title: 'Trainers & groups', blurb: `Racks or the whole pod for your clients, from $${TIERS.offpeak.pod}/hr.` },
  { id: 'investor', title: 'Investor', blurb: 'The model, the deck, or a call with the founder.' },
];

type Status = { kind: 'idle' } | { kind: 'loading' } | { kind: 'error'; message: string };

const Funnel: React.FC<FunnelProps> = ({ id, path, onPathChange, preset }) => {
  const [counts, setCounts] = useState<RackCount[] | null>(null);

  const loadCounts = useCallback(async () => {
    if (!isFunnelConfigured()) return;
    try {
      setCounts(await fetchRackCounts());
    } catch {
      setCounts(null); // the forms still work; rack dots just stay hidden
    }
  }, []);

  useEffect(() => {
    loadCounts();
  }, [loadCounts]);

  return (
    <section className="band join" id={id}>
      <div className="wrap">
        <h2>Get in before we open.</h2>
        <p className="lede">Founding members pick their rack first. The app list gets the first bookable hours. Nothing is charged until we open.</p>

        <div className="tabs" role="tablist" aria-label="Choose a path">
          {PATHS.map((p) => (
            <button
              key={p.id}
              id={`tab-${p.id}`}
              className="tab"
              role="tab"
              type="button"
              aria-selected={p.id === path}
              aria-controls="join-panel"
              onClick={() => onPathChange(p.id)}
            >
              <b>{p.title}</b>
              <span>{p.blurb}</span>
            </button>
          ))}
        </div>

        <div className="form" id="join-panel" role="tabpanel" aria-labelledby={`tab-${path}`}>
          {!isFunnelConfigured() && (
            <div className="preview">Preview mode: signups aren't connected to the database yet, so submitting shows an error.</div>
          )}
          {path === 'founding' && <MemberForm counts={counts} preset={preset} onReserved={loadCounts} onHourly={() => onPathChange('hourly')} />}
          {path === 'hourly' && <AppForm key="lifter" kind="lifter" preset={preset} />}
          {path === 'trainer' && <AppForm key="trainer" kind="trainer" />}
          {path === 'investor' && <InvestorForm />}
        </div>
      </div>
    </section>
  );
};

const ErrorNote: React.FC<{ message: string }> = ({ message }) => (
  <div className="err" role="alert">{message}</div>
);

const Done: React.FC<{ title: string; body: string; onReset: () => void }> = ({ title, body, onReset }) => (
  <div className="done" role="status">
    <h3>{title}</h3>
    <p>{body}</p>
    <button className="linkbtn small" type="button" onClick={onReset}>Submit another</button>
  </div>
);

/** A field bots fill in and people never see. */
const Honeypot: React.FC<{ value: string; onChange: (v: string) => void }> = ({ value, onChange }) => (
  <div className="hp" aria-hidden="true">
    <input type="text" tabIndex={-1} autoComplete="off" name="company_website" value={value} onChange={(e) => onChange(e.target.value)} />
  </div>
);

const Racks: React.FC<{ taken: number }> = ({ taken }) => (
  <span className="seats" aria-label={`${MEMBER_RACKS_PER_WINDOW - taken} of ${MEMBER_RACKS_PER_WINDOW} member racks left`}>
    {Array.from({ length: MEMBER_RACKS_PER_WINDOW }, (_, i) => (
      <i key={i} className={i < taken ? 'taken' : ''} />
    ))}
  </span>
);

/** Single- or multi-select chips. */
function Chips<T extends string | number>({ label, options, value, onChange }: {
  label: string;
  options: { id: T; label: string }[];
  value: T | T[] | null;
  onChange: (v: T) => void;
}) {
  const multi = Array.isArray(value);
  const lid = useId();
  return (
    <div className="ask">
      <span className="ask-l" id={lid}>{label}</span>
      <div className="chips" role={multi ? 'group' : 'radiogroup'} aria-labelledby={lid}>
        {options.map((o) => {
          const on = multi ? (value as T[]).includes(o.id) : value === o.id;
          return (
            <button
              key={String(o.id)}
              type="button"
              className="chip"
              {...(multi ? { 'aria-pressed': on } : { role: 'radio', 'aria-checked': on })}
              onClick={() => onChange(o.id)}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

const MemberForm: React.FC<{
  counts: RackCount[] | null;
  preset: FunnelPreset;
  onReserved: () => void;
  onHourly: () => void;
}> = ({ counts, preset, onReserved, onHourly }) => {
  const [slot, setSlot] = useState<MemberWindow>(preset.window ?? 'sunrise');
  const [days, setDays] = useState<PlanDays>(preset.days ?? 5);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [wouldPay, setWouldPay] = useState(false);
  const [trap, setTrap] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [result, setResult] = useState<ReserveResult | null>(null);

  useEffect(() => {
    if (preset.window) setSlot(preset.window);
    if (preset.days) setDays(preset.days);
  }, [preset]);

  const win = PRIME.find((w) => w.id === slot)!;
  const plan = PLANS.find((p) => p.days === days)!;
  const countFor = (w: MemberWindow) => counts?.find((c) => c.slot === w) ?? null;
  const chosen = countFor(slot);
  const full = chosen !== null && !fitsPlan(chosen, days);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (trap) return;
    if (!name.trim()) return setStatus({ kind: 'error', message: 'Add your name.' });
    if (!EMAIL_RE.test(email)) return setStatus({ kind: 'error', message: 'Enter a valid email address.' });
    setStatus({ kind: 'loading' });
    try {
      setResult(await reserveMemberRack({ name, email, slot, days, wouldPay }));
      setStatus({ kind: 'idle' });
      onReserved();
    } catch (err) {
      setStatus({ kind: 'error', message: (err as Error).message });
    }
  };

  if (result) {
    const reset = () => {
      setResult(null);
      setName('');
      setEmail('');
      setWouldPay(false);
    };
    if (result.status === 'founding')
      return (
        <Done
          title={`Your ${win.name} rack is held.`}
          body={`${win.hours}, ${plan.when}, at $${plan.price}/mo. We'll email before opening to confirm. Nothing is charged until then.`}
          onReset={reset}
        />
      );
    if (result.status === 'waitlist')
      return <Done title={`${win.name} is full for that plan. You're #${result.position} in line.`} body="If a member rack opens in this window, it goes to the waitlist in order. Meanwhile, any open rack can be booked by the hour." onReset={reset} />;
    return <Done title="You already have a place in this window." body="Same email, same window. Nothing more to do." onReset={reset} />;
  }

  return (
    <form onSubmit={submit} noValidate>
      <fieldset>
        <legend>1. Choose your window</legend>
        <div className="wins two-up">
          {PRIME.map((w) => {
            const c = countFor(w.id);
            const taken = c ? racksTaken(c) : null;
            const on = w.id === slot;
            return (
              <label key={w.id} className={`win${on ? ' on' : ''}`} style={{ ['--c' as string]: KIND.member.color }}>
                <input type="radio" name="slot" value={w.id} checked={on} onChange={() => setSlot(w.id)} />
                <span className="wn"><b>{w.name}</b>{taken !== null && <Racks taken={taken} />}</span>
                <span className="hrs">{w.hours} · weekdays</span>
                {taken !== null && (
                  <span className={`left${taken >= MEMBER_RACKS_PER_WINDOW ? ' full' : ''}`}>
                    {taken >= MEMBER_RACKS_PER_WINDOW ? 'Full · waitlist open' : `${MEMBER_RACKS_PER_WINDOW - taken} of ${MEMBER_RACKS_PER_WINDOW} member racks left`}
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend>2. Choose your days</legend>
        <div className="wins">
          {PLANS.map((p) => {
            const on = p.days === days;
            const open = chosen ? fitsPlan(chosen, p.days) : true;
            return (
              <label key={p.days} className={`win plan${on ? ' on' : ''}`} style={{ ['--c' as string]: 'var(--line)' }}>
                <input type="radio" name="days" value={p.days} checked={on} onChange={() => setDays(p.days)} />
                <span className="wn"><b>{p.label}</b></span>
                <span className="hrs">{p.when}</span>
                <span className="price">${p.price}/mo</span>
                {!open && <span className="left full">Full · waitlist open</span>}
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset disabled={status.kind === 'loading'}>
        <legend>3. Hold your rack</legend>
        <div className="fields">
          <input id="member-name" className="input" placeholder="Your name" aria-label="Your name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          <input id="member-email" className="input" type="email" placeholder="you@email.com" aria-label="Email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <Honeypot value={trap} onChange={setTrap} />
        <label className="check">
          <input id="member-would-pay" type="checkbox" checked={wouldPay} onChange={(e) => setWouldPay(e.target.checked)} />
          <span>I'd pay ${plan.price}/mo for a {win.name} rack, {plan.when}, when Slot Strength opens. I understand a missed hour is forfeited, not refunded or rebooked.</span>
        </label>
        <div className="actions">
          <button className="btn" type="submit">
            {status.kind === 'loading' ? 'Holding…' : full ? `Join the ${win.name} waitlist` : `Hold my ${win.name} rack`}
          </button>
          <p className="small">
            Free hold, no card. Rather pay as you go?{' '}
            <button type="button" className="linkbtn" onClick={onHourly}>Get app early access</button>.
          </p>
        </div>
        {status.kind === 'error' && <ErrorNote message={status.message} />}
      </fieldset>
    </form>
  );
};

const TIMES: { id: string; label: string }[] = [
  { id: 'early', label: 'Early · 5–8 AM' },
  { id: 'midday', label: 'Midday · 11 AM–2 PM' },
  { id: 'evening', label: 'Evening · 4–8 PM' },
  { id: 'late', label: 'Late · 8–10 PM' },
  { id: 'weekend', label: 'Weekends' },
];
const VISITS = ['1×', '2×', '3×', '4+'].map((v) => ({ id: v, label: `${v} a week` }));
const SESSIONS = ['1–5', '6–15', '16–30', '30+'].map((v) => ({ id: v, label: v }));
const PEAK_PRICES = [10, 14, 18, 22].map((v) => ({ id: v, label: v === 22 ? '$22+' : `$${v}` }));
const WANTS = [
  { id: 'rack', label: `Single racks · $${TRAINER.rackHour}/hr` },
  { id: 'pod', label: `The whole pod · $${TIERS.offpeak.pod}–${TIERS.peak.pod}/hr` },
  { id: 'block', label: `Monthly block · $${TRAINER.monthlyBlock}/mo` },
];

const AppForm: React.FC<{ kind: AppKind; preset?: FunnelPreset }> = ({ kind, preset }) => {
  const trainer = kind === 'trainer';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [business, setBusiness] = useState('');
  const [times, setTimes] = useState<string[]>(preset?.times ?? []);
  useEffect(() => {
    if (preset?.times?.length) setTimes((t) => Array.from(new Set([...t, ...preset.times!])));
  }, [preset]);
  const [weekly, setWeekly] = useState<string | null>(null);
  const [price, setPrice] = useState<number | null>(null);
  const [wants, setWants] = useState<string[]>([]);
  const [trap, setTrap] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (trap) return;
    if (trainer && !name.trim()) return setStatus({ kind: 'error', message: 'Add your name.' });
    if (!EMAIL_RE.test(email)) return setStatus({ kind: 'error', message: 'Enter a valid email address.' });
    setStatus({ kind: 'loading' });
    try {
      await joinAppWaitlist({ kind, email, name, business, times, weekly: weekly ?? undefined, maxPeakPrice: price ?? undefined, wants });
      setDone(true);
      setStatus({ kind: 'idle' });
    } catch (err) {
      setStatus({ kind: 'error', message: (err as Error).message });
    }
  };

  if (done)
    return (
      <Done
        title={trainer ? 'Trainer request received.' : "You're on the app list."}
        body={trainer
          ? 'The founder will be in touch about rates, pod times and a monthly block before we open.'
          : 'Booking opens to this list first, before the public. We will email you the day it does.'}
        onReset={() => {
          setDone(false);
          setEmail('');
        }}
      />
    );

  return (
    <form onSubmit={submit} noValidate>
      <fieldset disabled={status.kind === 'loading'}>
        <legend>{trainer ? 'Train your clients here' : 'Early access to the app'}</legend>
        <p className="hint">
          {trainer
            ? 'Book single racks by the hour, take the whole four-rack pod for a small group, or hold a monthly block at a set rate.'
            : 'Any open rack, any hour from 5 AM to 10 PM. Prepaid in the app; your phone opens the door. This list books first.'}
        </p>
        <div className={`fields${trainer ? ' three-up' : ''}`}>
          <input id={`${kind}-name`} className="input" placeholder={trainer ? 'Your name' : 'Your name (optional)'} aria-label="Your name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          <input id={`${kind}-email`} className="input" type="email" placeholder="you@email.com" aria-label="Email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          {trainer && <input id="trainer-business" className="input" placeholder="Business (optional)" aria-label="Business" autoComplete="organization" value={business} onChange={(e) => setBusiness(e.target.value)} />}
        </div>
        <Honeypot value={trap} onChange={setTrap} />
        {trainer && <Chips label="What would you book?" options={WANTS} value={wants} onChange={(v) => setWants(toggle(wants, v))} />}
        <Chips label="When would you book?" options={TIMES} value={times} onChange={(v) => setTimes(toggle(times, v))} />
        {trainer
          ? <Chips label="Client sessions a week" options={SESSIONS} value={weekly} onChange={setWeekly} />
          : <Chips label="How often would you lift?" options={VISITS} value={weekly} onChange={setWeekly} />}
        {!trainer && <Chips label="Most you'd pay for one rack at a peak hour (6–8 AM, 4–7 PM)" options={PEAK_PRICES} value={price} onChange={setPrice} />}
        <div className="actions">
          <button className="btn" type="submit">{status.kind === 'loading' ? 'Adding…' : trainer ? 'Request trainer access' : 'Get early access'}</button>
          <p className="small">Free, no card. Every question but email is optional.</p>
        </div>
        {status.kind === 'error' && <ErrorNote message={status.message} />}
      </fieldset>
    </form>
  );
};

const INTERESTS: { id: 'deck' | 'meeting' | 'both'; label: string }[] = [
  { id: 'deck', label: 'Send the deck' },
  { id: 'meeting', label: 'Book a call' },
  { id: 'both', label: 'Both' },
];

const InvestorForm: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [firm, setFirm] = useState('');
  const [interest, setInterest] = useState<'deck' | 'meeting' | 'both'>('deck');
  const [note, setNote] = useState('');
  const [trap, setTrap] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (trap) return;
    if (!name.trim()) return setStatus({ kind: 'error', message: 'Add your name.' });
    if (!EMAIL_RE.test(email)) return setStatus({ kind: 'error', message: 'Enter a valid email address.' });
    setStatus({ kind: 'loading' });
    try {
      await requestInvestorInfo({ name, email, firm, interest, note });
      setDone(true);
      setStatus({ kind: 'idle' });
    } catch (err) {
      setStatus({ kind: 'error', message: (err as Error).message });
    }
  };

  if (done)
    return (
      <Done
        title="Request received."
        body="The founder will follow up personally with the deck and the hybrid model."
        onReset={() => {
          setDone(false);
          setNote('');
        }}
      />
    );

  return (
    <form onSubmit={submit} noValidate>
      <fieldset disabled={status.kind === 'loading'}>
        <legend>Talk to the founder</legend>
        <p className="hint">
          Members pre-pay for two-thirds of prime time, so the rent is covered before the app sells a single hour. The app then sells every
          other rack-hour, prepaid. The model is underwritten with zero no-show or cancellation income; fees are upside. The member holds
          and app sign-ups on this page are the live demand signal.
        </p>
        <div className="fields three-up">
          <input id="investor-name" className="input" placeholder="Your name" aria-label="Your name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          <input id="investor-email" className="input" type="email" placeholder="you@firm.com" aria-label="Email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input id="investor-firm" className="input" placeholder="Firm (optional)" aria-label="Firm" autoComplete="organization" value={firm} onChange={(e) => setFirm(e.target.value)} />
        </div>
        <div className="chips" role="radiogroup" aria-label="What would you like?">
          {INTERESTS.map((c) => (
            <button key={c.id} type="button" role="radio" aria-checked={interest === c.id} className="chip" onClick={() => setInterest(c.id)}>
              {c.label}
            </button>
          ))}
        </div>
        <textarea id="investor-note" className="input" placeholder="Anything you'd like to see? (optional)" aria-label="Note" value={note} onChange={(e) => setNote(e.target.value)} />
        <Honeypot value={trap} onChange={setTrap} />
        <div className="actions">
          <button className="btn" type="submit">{status.kind === 'loading' ? 'Sending…' : 'Request info'}</button>
        </div>
        {status.kind === 'error' && <ErrorNote message={status.message} />}
      </fieldset>
    </form>
  );
};

export default Funnel;
