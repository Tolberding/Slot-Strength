# 7–8. Customer economics (CAC, retention, frequency) and payments risk

Research date: 2026-12-04. Tags: **[SOURCED]** with link; **[ESTIMATE]** with reasoning.

## Takeaway

There is **no published CAC or churn benchmark for pay-per-use fitness or court booking**. The best evidence is indirect. Monthly gym churn is ~3.35% (HFA) with ~20% quitting in the first 90 days. Intro-offer buyers convert to paying clients ~47% of the time (Mindbody). Frequent visitors (4+/month) stay longer. Pay-per-use users train **~3–6 times a month on average**; committed users train 3–4 times a week. The hourly model needs **roughly 5–8× more active customers** than the 33-member subscription base for the same racks, so CAC and churn become a fixed monthly cost. On payments, Stripe's dispute cost is **$15 + $15 if contested**. Disputes cluster on separately charged no-show or cancellation fees. Prepaying every booking and logging door access is the main defense.

## 7. Customer economics

| Data | Finding | Tag |
|---|---|---|
| Gym CAC (existing cost-model notes) | $100–$150 per paying member in standard markets; $500+ in competitive metros; trial funnels $30–$150 | [SOURCED] [Two-Brain](https://twobrainbusiness.com/paid-ads-guide/); [MyFitHive](https://myfithive.com/blog/view/gym-customer-acquisition-cost) (in existing notes) |
| Google Ads, all industries 2025 | avg CPC **$5.26**, avg cost per lead **$70.11** | [SOURCED] [WordStream 2025](https://wordstream.com/blog/2025-google-ads-benchmarks) |
| Fitness Google Ads | CPC $2.77–$6.17; **CPL $25–$67**; single-location $25–$55 | [SOURCED, aggregator, sourcing unclear] [Webtonic](https://www.webtonic.io/blog/fitness-google-ads-statistics) |
| Mindbody intro offers | **47% average conversion** from promoted intro offer to paying client; 90-day retention 35–45% higher for intro-offer clients; one gym 60% | [SOURCED, vendor] [Mindbody](https://www.mindbodyonline.com/business/education/blog/how-to-intro-an-offer-they-cant-refuse) |
| Gym retention (existing notes) | HFA 66.4% annual retention (~3.35%/month); Gymdesk 2–3.5%/month after day 90, ~1 in 5 quit within 90 days | [SOURCED] (existing cost model) |
| New-client attrition | ~50% of new clients cancel gym memberships within 6 months | [SOURCED, vendor] Mindbody guide (search extract) |
| Frequency → retention | members visiting 4+ times/month stay ~7 months longer (Bedford research, via ABC Fitness) | [SOURCED, vendor] [ABC Fitness](https://abcfitness.com/abc-articles/gym-member-retention-strategy/) |
| ClassPass usage | typical user works out **4–6 times per month** (2017); app opened 31×/month (2025); 91% of visits are repeat visits to studios already visited | [SOURCED, dated] [TechCrunch 2017](https://techcrunch.com/?p=1307061); [ClassPass 2026 impact report](https://classpass.com/partners/2026-industry-impact-report) |
| Solo60 (2021) | active users ~**3 bookings/week** (80 bookings, 25 customers, one week); only **20% of app users paid** (300 of 1,500) | [SOURCED] [HCM](https://www.healthclubmanagement.co.uk/health-club-management-features/HCM-People-Ben-Alderton/35069) |
| The Yard | members on unlimited ($265) mostly train **3–4×/week** | [SOURCED] [Kilo](https://usekilo.com/this-gym-makes-60k-month-by-renting-training-pods/) |
| FlexWerk trainers | each trainer books ~**60 h/month** | [SOURCED] [Kilo](https://usekilo.com/the-gym-where-trainers-start-a-gym-for-18/) |
| Unstaffed golf sim members | average tenure **5.5 months** (≈18%/month churn) | [SOURCED, search extract only, very low confidence] |
| Unstaffed 2-bay sim, small town | ~10 members after 6 weeks | [SOURCED, community post] [Skool](https://www.skool.com/launch-point-247-golf-sim-7707) |
| Planet Fitness cohort | 66% of Jan-2017 cohort still active at 10 months vs 59% avg of prior cohorts | [SOURCED] [Second Measure](https://secondmeasure.com/?p=364) |
| ClassPass as a channel | pays a confidential floor "typically based on a percentage of" direct pricing, often lower than a direct booking; old reported average payout "$12+" per visit | [SOURCED] [ClassPass FAQ](https://classpass.com/partners/faqs); [Vice](https://www.vice.com/en/article/classpass-is-squeezing-studios-to-the-point-of-death) |

### Inferences

- **[ESTIMATE] CAC per hourly customer.** A first paid booking costs about **$20 / $50 / $100** (Google CPL $25–$70 × ~50–70% first-booking conversion, plus free-intro costs). Turning that booker into a regular (4+ bookings/month) costs about **$60 / $150 / $300**, because only ~30–50% of first-timers become regulars.
- **[ESTIMATE] Bookings per active user per month: 4 / 6 / 9**, at 1.0–1.25 h each. Pay-per-use buyers book less often than unlimited members (3–4/week), because each hour has a visible price.
- **[ESTIMATE] Monthly churn of pay-per-use users (no booking in a 60-day window): 8% / 15% / 25%.** That is 2–7× the 3.35% subscription benchmark. Pay-per-use carries no cancellation friction, so lapses never show up as a cancel.
- **[ESTIMATE] Customer count needed.** In the mid case (≈115 rack-hours/rack/month × 12 racks ≈ 1,380 h; 6 bookings × 1.2 h = 7.2 h per user), the site needs **~190 active users**. At 15% monthly churn that is **~29 new regulars a month**. At $150 per regular, replacement marketing is **~$4,300/month**, about 75% of the three-pod Plan's $5,860 fixed cost. The subscription replaces ~1–2 seats a month at $200. Customer acquisition, not utilization, is the hourly model's binding cost. Trainers change this: one trainer at 60 h/month equals ~8 solo users and brings their own clients.
- **[ESTIMATE] Hybrid fix.** Rack City, The Yard and golf-sim chains all add a monthly plan ($79–$319) on top of pay-as-you-go. Expect 40–70% of hours to come from members and trainers at maturity.

## 8. Payments risk

| Data | Finding | Tag |
|---|---|---|
| Stripe US dispute fees | **$15 per dispute**, plus a **$15 "countered" fee** if you contest (refunded only if you win; the first $15 is kept). Changed June 2025 | [SOURCED] [Stripe support](https://support.stripe.com/questions/june-2025-pricing-updates-for-disputes); [Stripe pricing](https://stripe.com/pricing) |
| Stripe card pricing | 2.9% + 30¢ per card charge. On a $12 booking, fees are ~5.4%; on a $16 booking ~4.8% | [SOURCED] [Stripe](https://stripe.com/pricing); % = [ESTIMATE] |
| Chargeback rates | all-industry **0.26%** of transactions (Sift, Q3 2025, +24% YoY); gyms **~0.86%** (undated aggregator); subscriptions 0.5% | [SOURCED, aggregators] [Adaptiv](https://adaptivpayments.com/blog/chargeback-statistics); [Chargeback.io](https://www.chargeback.io/es/blog/average-e-commerce-chargeback-rate) |
| Network monitoring | Visa's VAMP threshold reported to drop to **1.5%** (April 2026); Mastercard ECM flags at 100 chargebacks/month or 1.5% | [SOURCED, search extract; verify with acquirer] |
| Visa no-show rules | Visa's guaranteed-reservation and "No Show" merchant-initiated-transaction rules were written for lodging, vehicle, equipment and similar rentals. They require a stored credential and a properly disclosed cancellation policy accepted at booking | [SOURCED, dated 2015 guide] [Visa](https://usa.visa.com/content/dam/VCOM/download/merchants/Guaranteed%20Reservations%20for%20Merchants%20VBS%2018.AUG.15.pdf); [Cybersource MIT docs](https://developer.cybersource.com/api/soap-developer-guides/dita-payments/MITs.html) |
| Winning no-show disputes | evidence needed: the cancellation policy, proof it was shown and accepted, cancellation timing, and usage/access records | [SOURCED, processor docs] [Adyen reason codes](https://docs.adyen.com/risk-management/understanding-disputes/dispute-reason-codes.md); [Teya](https://help.teya.com/hc/en-gb/articles/46193967562641-Chargeback-Reason-Codes-and-Document-Requirements) |
| Friendly fraud | ~45% of global merchant chargeback volume is fraudulent/first-party (Mastercard 2025) | [SOURCED] [Mastercard](https://mastercard.com/us/en/news-and-trends/Insights/2025/what-s-the-true-cost-of-a-chargeback-in-2025.html) |

### Inferences

- **[ESTIMATE] Dispute rate: 0.3% / 0.6% / 1.0% of card transactions** for prepaid bookings. Separately charged no-show or late-cancel fees would dispute at a much higher rate, roughly 2–5% of those fee charges. Each dispute costs $15–$30 plus the charge if lost. For a $10 fee, fighting is rarely worth it.
- **[ESTIMATE] Micro-transaction fees.** Small bookings make card fees heavy. A stored-value wallet (top up $50–$100, deduct per booking) cuts the 30¢ fixed fee, but wallets raise the gift-card questions in file 06. A monthly plan billed by ACH (0.8%, capped at $5) is cheapest.
- **[ESTIMATE] Design.** Take full payment at booking. Show the cancellation policy at checkout with a checkbox. Keep Kisi door logs as proof of no-entry or entry. Waive the first late cancel. That keeps disputes near the all-industry rate.
