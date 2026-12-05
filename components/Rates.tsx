import React from 'react';
import type { FunnelPath } from './Funnel';
import { CLOSE_HOUR, KIND, OPEN_HOUR, PLANS, PRIME, RULES, TIERS, TRAINER, fmtHour, primeAt, tierAt, type Tier } from '../lib/rates';

/*
 * How the hours are sold: a day strip (price per rack-hour, with the members' prime windows
 * marked), three ways to book, and the booking rules.
 */

const HOURS = Array.from({ length: CLOSE_HOUR - OPEN_HOUR }, (_, i) => OPEN_HOUR + i);
const TICKS = [5, 8, 11, 14, 17, 20];

const Strip: React.FC<{ weekend?: boolean }> = ({ weekend = false }) => (
  <div className="strip-row">
    <b className="strip-l">{weekend ? 'Sat–Sun' : 'Mon–Fri'}</b>
    <div className="strip" role="list" aria-label={weekend ? 'Weekend prices by hour' : 'Weekday prices by hour'}>
      {HOURS.map((h) => {
        const tier = tierAt(h, weekend), prime = weekend ? null : primeAt(h);
        return (
          <span
            key={h}
            role="listitem"
            className={`hr ${tier}${prime ? ' prime' : ''}`}
            aria-label={`${fmtHour(h)}: ${TIERS[tier].name}, $${TIERS[tier].rack} a rack${prime ? `, ${prime.name}: most racks held by members` : ''}`}
          >
            <em>${TIERS[tier].rack}</em>
          </span>
        );
      })}
      {!weekend && PRIME.map((w) => (
        <i
          key={w.id}
          className="prime-band"
          aria-hidden="true"
          style={{ gridColumn: `${w.h0 - OPEN_HOUR + 1} / ${w.h1 - OPEN_HOUR + 1}` }}
        >
          {w.name}
        </i>
      ))}
    </div>
  </div>
);

const TIER_ORDER: Tier[] = ['peak', 'shoulder', 'offpeak'];

const Rates: React.FC<{ onPick: (path: FunnelPath) => void }> = ({ onPick }) => (
  <section className="band rates" id="rates">
    <div className="wrap">
      <h2>One gym. Every hour sold.</h2>
      <p className="lede">
        Members keep two-thirds of the racks at Sunrise and Sunset. Every other rack, every other hour, is open in the app from{' '}
        {fmtHour(OPEN_HOUR)} to {fmtHour(CLOSE_HOUR)}.
      </p>

      <div className="daystrip">
        <Strip />
        <Strip weekend />
        <div className="strip-row axis" aria-hidden="true">
          <span className="strip-l" />
          <div className="strip">
            {TICKS.map((h) => <span key={h} style={{ gridColumn: h - OPEN_HOUR + 1 }}>{fmtHour(h)}</span>)}
          </div>
        </div>
        <ul className="legend">
          {TIER_ORDER.map((t) => (
            <li key={t}><i className={`hr ${t}`} />{TIERS[t].name} ${TIERS[t].rack}/rack-hour</li>
          ))}
          <li><i style={{ background: KIND.member.color }} />Members hold 8 of 12 racks</li>
        </ul>
      </div>

      <div className="offers">
        <article className="panel offer" style={{ ['--c' as string]: KIND.member.color }}>
          <h3>Member rack</h3>
          <p>The same rack at the same time, every week: Sunrise {PRIME[0].hours} or Sunset {PRIME[1].hours}.</p>
          <ul className="prices">
            {PLANS.map((p) => <li key={p.days}><span>{p.label} · {p.when}</span><b>${p.price}/mo</b></li>)}
          </ul>
          <p className="small">Miss it, lose it: a missed hour isn't refunded or rebooked.</p>
          <button className="btn" type="button" onClick={() => onPick('founding')}>Hold a member rack</button>
        </article>
        <article className="panel offer" style={{ ['--c' as string]: KIND.app.color }}>
          <h3>By the hour</h3>
          <p>Any open rack, booked and paid in the app. Your phone opens the door for your hour.</p>
          <ul className="prices">
            {TIER_ORDER.map((t) => <li key={t}><span>{TIERS[t].name}</span><b>${TIERS[t].rack}/hr</b></li>)}
          </ul>
          <p className="small">Cancel free up to 2 hours before.</p>
          <button className="btn" type="button" onClick={() => onPick('hourly')}>Get app early access</button>
        </article>
        <article className="panel offer" style={{ ['--c' as string]: KIND.pod.color }}>
          <h3>Trainers & groups</h3>
          <p>Bring clients to single racks, or take the whole four-rack pod for a small group.</p>
          <ul className="prices">
            <li><span>Whole pod</span><b>${TIERS.offpeak.pod}–{TIERS.peak.pod}/hr</b></li>
            <li><span>Trainer rack</span><b>${TRAINER.rackHour}/hr</b></li>
            <li><span>Monthly block</span><b>from ${TRAINER.monthlyBlock}/mo</b></li>
          </ul>
          <p className="small">Invoiced monthly.</p>
          <button className="btn" type="button" onClick={() => onPick('trainer')}>Trainer access</button>
        </article>
      </div>

      <ol className="rules-row">
        {RULES.map((r) => <li key={r.k}><b>{r.k}</b>{r.v}</li>)}
      </ol>
      <p className="note">Prices are before Kansas sales tax (9.35%). Founding rates; final prices are set before opening.</p>
    </div>
  </section>
);

export default Rates;
