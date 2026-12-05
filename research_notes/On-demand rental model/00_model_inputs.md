# On-demand (hourly) rental model: recommended financial-model inputs

Research date: 2026-12-04. Sources and reasoning are in files 01–06 of this folder. Every value is a steady-state assumption (month 12+) unless noted. Prices are per booking, before sales tax; Kansas taxes them at 9.35% like memberships.

| Input | Low | Mid | High | Confidence | Main basis (file) |
|---|---|---|---|---|---|
| Peak rack-hour price (weekday 5–8 AM, 4–8 PM; weekend AM) | $12 | $16 | $22 | Medium | Rack City NYC $20/h; FlexWerk IN $18–22; Gym Pod ~$19; Solo60 £15–25 (02) |
| Off-peak rack-hour price | $6 | $9 | $12 | Medium-low | Rack City off-peak plan $7.90–$15.90/h; Unlimited ≈ $11–15/h (02) |
| Whole 4-rack pod, per hour | $40 | $55 | $75 | Low | ~3–3.5× a peak rack; Peerspace KC studios $68–$123 as ceiling (02) |
| Utilization, off-peak | 3% | 6% | 15% | Low | Pickleball off-peak low 15% / median 30%; solo midday demand thinner (03) |
| Utilization, shoulder | 8% | 18% | 35% | Low | Interpolated (03) |
| Utilization, peak | 25% | 45% | 70% | Low-medium | Pickleball peak median 70%; Yard/FlexWerk 24–41% blended (03) |
| Blended utilization (result) | ~13% | ~24% | ~42% | Low | Weighted by ~43/26/40 weekly hours (03) |
| Peak share of booked demand | 55% | 65% | 75% | Medium | Gym traffic 45–55% in 7–9 h, tilted to peak for paid solo use (03) |
| No-show rate (prepaid bookings) | 3% | 6% | 10% | Medium-low | Prepaid restaurants ~1%; padel prepaid <6%; fitness unprepaid 8–20% (04) |
| Late-cancel rate (inside window) | 3% | 6% | 10% | Low | All cancels 15–25%; most fall outside a 2–4 h window (04) |
| Net fee/forfeit income | 1% | 2% | 3% of gross | Low | (04) |
| Breakage | 0% (pay-per-booking) | 4% (non-expiring packs) | 8% (packs); 10–30% of hours in resetting monthly plans | Low | Gift-card 1.5–8%; 5-year rule (04, 06) |
| CAC per hourly customer | $20 first booking / $60 regular | $50 / $150 | $100 / $300 | Low | Google CPL $25–70; 47% intro conversion; gym CAC $100–150 (05) |
| Bookings per active user per month | 4 | 6 | 9 (×1.0–1.25 h) | Medium-low | ClassPass 4–6/mo; Solo60 ~3/wk; Yard 3–4/wk (05) |
| Monthly churn of pay-per-use users | 8% | 15% | 25% | Low | Subscription 3.35%; no PPU benchmark; golf-sim tenure 5.5 mo (05) |
| Trainer rental price | $15/rack-h; $350/mo block | $22/rack-h; $450/mo | $30/rack-h; $600/mo | Medium | FlexWerk $18–22; Yard $28–42; Roseville $400/mo (02) |
| Dispute rate (card transactions) | 0.3% | 0.6% | 1.0% | Medium-low | All-industry 0.26%; gyms ~0.86%; $15+$15 Stripe (05) |
| Sales tax treatment | 9.35% taxable (same as memberships); trainer space rental possibly nontaxable | 9.35% on all consumer and trainer bookings; retained fees taxable | 10.35–11.35% special district | High for consumer use; low for trainer rentals | K.A.R. 92-19-22b "physical fitness services" (06) |

## Derived checks (ESTIMATE)

- Per-rack gross per month: low ~$670, mid ~$1,680, high ~$3,860. The subscription earns $825 at 100% and $759 at 92% (03).
- Hourly matches the subscription at about 50–60 paid rack-hours per rack per month (~11–13% blended utilization).
- The mid case needs ~190 active users for 12 racks, against 33 subscription members. At 15% churn that means ~29 new regulars a month, or ~$4.3k/month of acquisition at $150 each (05).
