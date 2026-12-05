# Tech Stack, Access Control, Payments, and Insurance Costs: Slot Strength (Overland Park, KS)

Research date: 2026-12-04. Labels used below: **[SOURCED]** means the number comes from the cited page. **[ESTIMATE]** means I calculated or assumed it and no single source states it. Vendor pages were read in late 2026 unless a date is given. Many "pricing guides" come from competitors or resellers (Kisi, Gymdesk, PushPress, getsafeandsound, Coram, Spot AI), and these are flagged where it matters.

Model assumptions used throughout **[ESTIMATE]**:
- 1 pod = 12 members. Revenue is 12 x $225-$300 = **$2,700-$3,600/mo ($32,400-$43,200/yr)**.
- 3 pods in one site = 36 members. Revenue is **$8,100-$10,800/mo ($97,200-$129,600/yr)**.
- 1 pod has 1 controlled entry door and 4 cameras. 3 pods has 1-2 controlled doors and about 8 cameras.

---

## Q1. Keyless access control: costs, and whether access can be limited to a member's reserved window

### Takeaway
Kisi is the only major cloud access vendor with **published gym pricing**: $99-$299/mo per location, plus about $850 for a controller and $475 for a reader, plus installation. It also has **documented booking-window access** through Mindbody and Glofox. With those integrations, a door opens from a set time before a booked class or appointment (60 minutes by default for Mindbody, adjustable) until the booking ends. PushPress and Gymdesk control access by membership or plan rather than by individual booking. Brivo, Avigilon Alta (Openpath), Salto KS, and Latch/DOOR are sold by quote through dealers, and third-party estimates put them at about $1,500-$5,000 per door installed. Ubiquiti UniFi Access is the low-cost, subscription-free hardware option, but it has no off-the-shelf gym-booking integration.

### Cited Findings
**Kisi (fitness pricing page)**
- Software plans, listed as "starting price per location". **Base $99**: up to 2 locations, 1 door included, 200 users, 1 admin. **Standard $149**: 1 door, 1,000 users, 2 admins, CRM integration. **Pro $199**: 2 doors included, unlimited users, 5 admins, CRM + VMS integration, **API and SDK access**. **Elite $299**: tailored. Annual contracts are discounted, but annual prices aren't listed. Additional doors are sold as add-ons with no price shown. **[SOURCED]** — [Kisi fitness pricing](https://getkisi.com/pricing/fitness)
- Hardware: **Controller Pro 2 $850** (required; up to 4 access points per location), **Reader Pro 2 $475**, Terminal Pro $595, Wiegand board $150, two-wire switch $499, two-wire adapter $189. The price includes a 5-year hardware warranty and 24/7 support. A banner offered a **free Controller Pro with eligible subscriptions**, a time-limited promotion. **[SOURCED]** — [Kisi fitness pricing](https://getkisi.com/pricing/fitness)
- Installation is not included. "Many gyms self-install", and the quote includes an installer estimate per door. **[SOURCED]** — [Kisi fitness pricing](https://getkisi.com/pricing/fitness)
- Kisi's own industry guide gives a range of $30-$200/mo for access software and $600-$1,600/yr per door for a basic door license. This is a vendor estimate. Some Capterra reviewers say Kisi moved from door-based to per-user billing on 14 days' notice. — [Kisi pricing page](https://www.getkisi.com/pricing); [Capterra Kisi](https://capterra.com/p/147727/Keyless-Door-Access/); [Findstack: $99-$199/mo](https://findstack.com/products/kisi/pricing)

**Booking-window integrations (the key requirement)**
- **Kisi + Mindbody:** "Access starts 60 minutes before the booking and ends when the booking ends." Admins can change both offsets ("Booking access starts in (minutes)" / "ends in (minutes)"). Bookings are processed every 15 minutes. Any class or appointment booking grants access, or access can be limited to specific appointment types or staff. Members with active memberships can also get standing access through the membership sync. — [Kisi docs: Mindbody](https://docs.kisi.io/marketplace/fitness/mindbody)
- **Kisi + Glofox:** access is granted 1 hour before a scheduled class and revoked right after it. The window is adjustable, and cancelling a booking removes access immediately. Kisi's docs give the sync interval as 15 minutes on one page and 30 minutes on another. — [Kisi docs: Glofox](https://help.kisi.io/marketplace/fitness/glofox); [Kisi Glofox troubleshooting](https://docs.kisi.io/marketplace/fitness/glofox/troubleshooting-glofox)
- **Gymflow + Kisi:** members who book a class tied to a facility can open the door from the app up to 15 minutes before the class starts. — [Gymflow help](https://support.gymflow.io/en/articles/10429461-grant-access-for-class-bookings)
- **PushPress + Kisi** (built by PushPress): grants or revokes access "based on plan membership status". Access rules are set **per membership plan**, and members can enter "during whatever hours their plan allows." Hardware must be Kisi- or HybridAF-compatible. Onboarding is handled for the Pro and Max tiers. I found no booking-level time window. — [Kisi docs: PushPress](https://docs.kisi.io/marketplace/fitness/pushpress); [PushPress 24/7 access](https://www.pushpress.com/features/24-7-gym-access); [PushPress help: 24-hour Kisi](https://help.pushpress.com/en/articles/12885148-enable-24-hour-gym-access-using-the-kisi-integration-with-core-by-pushpress)
- **Gymdesk:** door access integrates with Rhombus (recommended), Kisi, and Seam (hundreds of lock models). Access depends on membership status and overdue payments, with **business-hours rules** set in the door-access settings. I found nothing documenting per-booking windows. Door access is an add-on **"from $100/mo."** Gymdesk's one-pager puts a local installer at about $1,500 and notes that Salto KS needs its own subscription, while some readers (e.g., 33 Lock Intellireader) don't. — [Gymdesk door access docs](https://docs.gymdesk.com/help/door-access); [Gymdesk + Rhombus](https://docs.gymdesk.com/en/help/docs/door-access-with-rhombus); [Gymdesk door access one-pager](https://docs.gymdesk.com/hubfs/MKT1547-Gymdesk-Door-Access-Onepager%20(3).pdf?hsLang=en); [Gymdesk cost article (add-on price)](https://gymdesk.com/blog/gym-management-software-cost)

**Brivo**
- In 2026 the Standard edition moved to a **$10/mo base plus per-reader fees**: $18.50/reader/mo for readers 1-2, $15 for readers 3-12, $6.20 for 13+. The older tiers were $13.50/door/mo for the first 2 doors. Hardware and installation are about **$1,500-$3,500 per door**. All figures are from a reseller guide; Brivo publishes no price list. — [getsafeandsound: Brivo pricing 2026](https://getsafeandsound.com/blog/brivo-pricing/); [Kisi review of Brivo (competitor): $15-$50/door/mo](https://www.getkisi.com/best-access-control-systems/brivo-review-comparison)

**Avigilon Alta (formerly Openpath)**
- Pricing is quote-only through integrators. Third-party estimates: license **$5-$20/reader/mo**, reader hardware over $1,000/door, installation **$500-$1,200/door**, and **$2,500-$5,000 per door all-in**. Another guide gives $1,300-$2,800 per door per year depending on tier. These sources conflict and have an interest in the outcome. — [getsafeandsound: Openpath pricing](https://getsafeandsound.com/blog/openpath-access-control-pricing/); [Kisi review of Avigilon (competitor)](https://www.getkisi.com/best-access-control-systems/avigilon); [G2 Avigilon Alta](https://www.g2.com/products/avigilon-alta/pricing)

**Salto KS / Latch (DOOR)**
- Salto KS has Lite and Pro subscription tiers but no public dollar prices; it is quoted per deployment. — [Salto KS subscription announcement](https://saltosystems.com/en/blog/announcing-new-salto-ks-subscription-model/); [Kisi vs Salto](https://www.getkisi.com/best-access-control-systems/salto-access-control-review)
- Latch's FAQ, which is undated and probably stale, quoted **$5/door/mo** for Mission Control. Latch has since rebranded as DOOR and no longer publishes software pricing. Latch is aimed mainly at multifamily housing. — [Latch FAQ](https://www.latch.com/pages/faqs); [ButterflyMX DOOR review](https://butterflymx.com/blog/door-intercom-review/)

**Ubiquiti UniFi Access (low-cost)**
- US store prices: **G2 Starter Kit $289**, **G3 Starter Kit $299** (1 door, 1 reader, Touch Pass), G3 Starter Kit Pro $599 (entry and exit readers). **Cloud Gateway Ultra $129**. — [UniFi G2 Starter Kit](https://store.ui.com/us/en/products/ua-g2-sk); [UniFi Access starter kit](https://store.ui.com/us/en/products/ua-sk); [Cloud Gateway Ultra](https://store.ui.com/us/en/products/ucg-ultra)

**Gym-focused options**
- Glofox lists access control and check-in as a feature, and Mindbody lists gym-access partners. Kisi has gym-software integrations with Mindbody, Glofox, PushPress, Gymdesk, TeamUp, bsport, AllBooked, and others. — [Glofox access control](https://www.glofox.com/features/access-control-check-in/); [Mindbody gym-access partners](https://integrations.mindbodyonline.com/partners/gym-access); [Kisi TeamUp integration](https://www.getkisi.com/integrations/teamup)

### Inferences
- **Restricting access to reserved windows is feasible.** The proven paths are (a) Kisi + Mindbody or Kisi + Glofox, which have native booking windows, or (b) a custom booking site that calls Kisi's API, which requires the **Pro tier, $199/mo**. Under (b), the site would create time-boxed access when a slot is reserved, and the same could be done with Seam or UniFi Access APIs. **[ESTIMATE / design inference]** I could not confirm the UniFi Access API's capabilities for time-boxed grants.
- **Workaround with PushPress:** because access is set per plan, each recurring slot could be its own plan (for example, "Mon/Wed/Fri 6:00-7:15am") with access hours limited to that window. This should give slot-only entry without booking-level integration. This is my inference from "members can enter during whatever hours their plan allows" and has not been tested.
- **Per-door cost bands for 1 entry door [ESTIMATE, built from sourced parts]:**
  - **Low (UniFi Access):** about $430 hardware (starter kit + gateway) + $300-$1,000 for lock hardware and labor = **about $750-$1,450 upfront, $0/mo**.
  - **Mid (Kisi):** $850 controller (possibly $0 with the promo) + $475 reader + $500-$1,500 installation = **about $1,300-$2,800 upfront, plus $99-$199/mo**.
  - **Premium (Avigilon Alta / Brivo / Verkada through an integrator):** **about $2,500-$5,000 upfront per door, plus about $20-$60/mo per door**.
- Going to 3 pods in the same site probably adds 0-1 controlled door. Kisi's single controller handles up to 4 access points, so adding a door mostly costs a reader, a lock, and labor.

### Gaps
- I found no published price for Kisi's extra-door add-on, Kisi annual-contract pricing, or Kisi's Fit/OSP plan differences.
- I found no public pricing for Salto KS, current Latch/DOOR, or Avigilon Alta. All of them need dealer quotes.
- I found no pricing for Seam's API. Whether UniFi Access exposes an API for time-boxed credentials is unverified.
- No documentation confirms that PushPress or Gymdesk support booking-level windows.
- I found no FDD data (Anytime Fitness, Snap, Jetts) on access-control or technology costs in the time available.

---

## Q2. Security cameras for 3-4 cameras in a small space

### Takeaway
UniFi Protect costs about $180 per camera plus a local recorder and has **no mandatory subscription**. Rhombus costs about $400-$550 per camera, with year 1 bundled in at that price, then **$149/camera/yr** (Professional) or $199 (Enterprise). Verkada costs **$699+ per camera plus $249/camera/yr**, or about $220/yr on longer prepaid terms. Wyze and Arlo are consumer-grade (Wyze Cam Plus is $2.99/camera/mo) and poorly suited to a commercial liability record.

### Cited Findings
- **UniFi G5 Dome: $179** in Ubiquiti's US store, $199 at Best Buy, $228.99 at CDW. G5 Dome Ultra (indoor) $140.99 at Staples. — [Ubiquiti store](https://store.ui.com/us/en/products/uvc-g5-dome); [Staples](https://www.staples.com/ubiquiti-networks-unifi-protect-g5-ultra-indoor-wired-network-dome-camera-white-uvc-g5-dome-ultra/product_24601924)
- UniFi Protect local storage comes with "zero licensing fees", and Protect 7.0 says "No licensing fees". Optional paid services (cloud storage tiers, UI Care) exist but aren't required. Retention depends on drive size. — [Ubiquiti blog: Protect 7.0](https://blog.ui.com/article/introducing-protect-7-0); [Ubiquiti blog: UNVR Instant](https://blog.ui.com/article/introducing-unvr-instant); [ifeeltech UniFi Protect 2026 guide](https://ifeeltech.com/unifi-security-cameras-review/amp)
- **Rhombus:** R120 Mini Dome listed at **$548 including hardware and license**, R200 Mini Dome $599 (hardware), R230 WiFi Dome $999, R410 Dome $1,499. Licenses: **Professional $149/camera/yr**, **Enterprise $199/camera/yr** (Rhombus's own blog). All cameras "require an ongoing license to operate." A 3-year Professional license costs $399 at CDW. Installation, accessories, and PoE typically add 25-40%. One review instead cites a $649 Enterprise license, which conflicts with the other figures. — [Rhombus pricing](https://rhombus.com/pricing); [Rhombus licensing blog](https://www.rhombus.com/blog/announcing-the-r2-r2-180-r2-l-long-range-and-simplified-licensing); [getsafeandsound Rhombus 2026](https://getsafeandsound.com/blog/rhombus-pricing/); [CDW 3-yr license](https://www.cdw.com/product/rhombus-3-year-professional-camera-console-license/7114036)
- **Verkada:** camera hardware **$699-$5,299+**. A license is mandatory: **$249/camera for 1 year**, $1,099 for 5 years, **$2,199 for 10 years** (about $220/yr). Older guides quoting $199/yr are out of date. — [getsafeandsound Verkada 2026](https://getsafeandsound.com/blog/verkada-cameras-price/); [Coram: Verkada pricing](https://www.coram.ai/post/verkada-pricing)
- **Wyze Cam Plus: $2.99/camera/mo**, or Cam Unlimited $9.99/mo. Arlo Secure prices conflict across sources ($2.99-$9.99 for a single camera, $9.99-$19.99 unlimited), and Arlo has confirmed price increases. Both are consumer plans. — [Wyze service plans](https://www.wyze.com/pages/wyzeserviceplans); [Digital Trends comparison](https://digitaltrends.com/home/comparison-security-camera-subscription-plans); [Arlo price change notice](https://www.arlo.com/en_ch/arlo-secure-price-increases-2)
- Gymdesk recommends Rhombus, which also does door access, for its door-access integration. Kisi's Pro tier includes VMS (video) integration. — [Gymdesk + Rhombus](https://docs.gymdesk.com/en/help/docs/door-access-with-rhombus); [Kisi fitness pricing](https://getkisi.com/pricing/fitness)

### Inferences
- **4 cameras (1 pod) [ESTIMATE from sourced unit prices]:**
  - **Low, UniFi:** 4 x $179 = $716, plus a Protect-capable console with a drive and a PoE switch (my estimate: about $300-$600; the $129 UCG-Ultra listing didn't confirm it runs Protect). **About $1,000-$1,300 upfront, $0/mo.**
  - **Mid, Rhombus:** 4 x $548 = $2,192 including year 1, plus 25-40% for installation (about $550-$880). **About $2,700-$3,100 upfront, then $596/yr (about $50/mo).**
  - **Premium, Verkada:** 4 x ~$800-$1,200 hardware, plus 4 x $249/yr license. **About $3,200-$4,800 upfront plus installation, then about $1,000/yr (about $83/mo)**, or prepay 10 years at 4 x $2,199 = $8,796.
- **About 8 cameras (3 pods):** roughly double the figures above. UniFi is about $1,700-$2,300 with $0/mo. Rhombus is about $4,400 + installation, then about $100/mo. Verkada is about $6,500-$9,600, then about $166/mo.
- Wyze/Arlo save money but are a liability concern for an unstaffed facility. Insurers and courts value reliable, retained footage, and these products have no business-grade access integration.

### Gaps
- I didn't verify which UniFi console models run Protect or the current UNVR/Cloud Gateway Max prices.
- I found no sourced local low-voltage camera installation rates for Kansas City.
- Wyze and Arlo commercial terms weren't checked.

---

## Q3. Gym management, booking, and billing software (under 50 members)

### Takeaway
For under 50 members, published 2026 prices run from **about $75/mo (Gymdesk) to about $360/mo (Mindbody field reports)**. The platforms with **documented booking-window door access via Kisi** are **Mindbody and Glofox** (and Gymflow). PushPress and Gymdesk gate access by plan or membership plus business hours. Most platforms are built around classes or open-gym memberships rather than "recurring reserved slots", so a recurring weekly reservation has to be modeled as a recurring class enrollment or appointment (Mindbody, Glofox, TeamUp) or as a slot-specific plan (PushPress).

### Cited Findings
Unless noted, figures are from Gymdesk's 2026 cost article (dated Oct 27, 2026, rechecked Nov 22, 2026; the author works for Gymdesk) — [Gymdesk: gym software cost 2026](https://gymdesk.com/blog/gym-management-software-cost):
- **Gymdesk:** **$75/mo (up to 50 members)**, $100 (100), $150 (150), $200 (250). Card processing 2.9% + $0.30 plus a $5/mo payments account fee. Month-to-month, no setup fee. Add-ons: **door access from $100/mo**, branded app $100/mo.
- **PushPress:** Free $0 (processing 4.99% + $0.30), **Pro $159** (2.89% + $0.30), **Max $229** (2.75% + $0.30). Add-ons: Grow $329/mo, Train $79+/mo, branded app $97/mo. PushPress's own comparison shows the same tiers. — also [Dupple 2026 comparison](https://dupple.com/learn/best-gym-management-software)
- **Wodify:** Essentials **$199/mo per location** (Oct 2026). Processing as low as 2.7% + 30¢ (card) and **1.5% + 30¢ (ACH)**. Other sources say "from $79/mo", so the sources conflict and tiers changed in late 2026. — [Dupple](https://dupple.com/learn/best-gym-management-software)
- **Zen Planner:** Studio **$99/mo (0-45 active members)** up to $289/mo (251+). Website $99/mo, Engage $249/mo, branded app $39-$99/mo. Processing rates aren't published.
- **Mindbody:** quote-only, advertised "from $79/mo". Third-party figures: Starter about $99-$159 up to $499+ for Ultimate. **US field reports $250-$360/mo.** Processing 2.75% in person, 3.5% + $0.15 online (field-reported). Marketplace commission is 20% of a new client's first purchase, capped at $30. Contracts of 12-36 months or a 90-day minimum are reported. — also [Dupple](https://dupple.com/learn/best-gym-management-software)
- **Glofox (ABC Glofox):** Essential **$275**, Boost $375, Elite $625. Essential is **$99/mo for a new studio's first year**. Processing 2.5-2.9% via Stripe or GoCardless.
- **TeamUp:** **$119/mo (0-100 customers)**, no setup fee. Branded app $99/mo. Kisi has a TeamUp integration. — [Kisi TeamUp integration](https://www.getkisi.com/integrations/teamup)
- **Exercise.com:** Basic **$239/mo** (consistent across directories). — [Capterra Exercise.com](https://www.capterra.com/p/152284/exercise-com/pricing/)
- **Mariana Tek:** no public pricing. Estimates range from $179/mo (comparison site) to **$399/mo plus a $1,250 onboarding fee** (cited in a Mindbody competitor blog, unconfirmed). — [Exercise.com on Mariana Tek cost](https://www.exercise.com/grow/how-much-does-mariana-tek-cost); [Mindbody vs Mariana Tek 2026](https://www.mindbodyonline.com/en-gb/business/education/blog/2026-studio-software-comparison-mindbody-vs-mariana-tek)
- Others: Vagaro $30/mo base (3.5% + $0.19 card on file), GymMaster $89 (up to 100 members), MyStudio $79 (1% ACH). — [Gymdesk cost article](https://gymdesk.com/blog/gym-management-software-cost)

### Inferences
- **Best fit for "reserved slot opens the door":** Kisi + Mindbody (recurring appointment or class enrollment per slot, access starting N minutes before) or Kisi + Glofox (recurring class bookings). Software plus Kisi then costs about **$99-$360/mo + $99-$149/mo**. **[ESTIMATE]**
- **Cheapest integrated option:** Gymdesk at $75 + $100 door add-on = **$175/mo**, or PushPress Pro at $159 + Kisi at $99-$149. Both control access by plan or membership plus hours, not by individual booking. With PushPress, per-slot plans may approximate slot-only access (see Q1).
- All the per-member tiers stay at their lowest level at 36 members (Gymdesk ≤50, Zen Planner ≤45, TeamUp ≤100), so **software cost barely changes from 1 pod to 3 pods**.

### Gaps
- I found no vendor documentation for a native "recurring reserved time slot with capacity 4 per rack-pod" product in any of these platforms. Each would need a demo to confirm the workflow.
- Glofox's post-first-year pricing and Mindbody contract terms come from third parties.
- Hardware/API costs for Wodify or Zen Planner door integrations were not researched.

---

## Q4. Custom booking site + Stripe Billing vs integrated processors (cost per $300 membership)

### Takeaway
On Stripe, a $300 monthly membership costs **$11.10 by card** (2.9% + 30¢ + 0.7% Billing, 3.7%) or **$4.50 by ACH** (0.8%, cap not reached, + 0.7% Billing, 1.5%). Integrated gym processors cost about $8.40-$9.00 by card for $300 but come with a $75-$360/mo software fee. For 12 members on ACH, Stripe costs about $54/mo; all-card costs about $133/mo.

### Cited Findings
- Stripe US standard pricing: **cards 2.9% + 30¢**; international +1.5% (+1% if currency conversion); **ACH Direct Debit 0.8% capped at $5.00**; instant bank payments 2.6% + 30¢; **Stripe Billing 0.7% of Billing volume** (pay-as-you-go; the annual plan starts at $620/mo); Invoicing 0.4%; Tax 0.5% (no-code); **dispute fee $15**, plus $15 to respond manually (refunded if won). — [Stripe pricing](https://stripe.com/pricing)
- Integrated rates: PushPress Pro 2.89% + $0.30, Max 2.75% + $0.30, Free 4.99% + $0.30. Wodify card 2.7% + 30¢ and ACH 1.5% + 30¢. Gymdesk 2.9% + $0.30 + $5/mo. Glofox 2.5-2.9%. Mindbody online 3.5% + $0.15 (field-reported). MyStudio ACH 1%. — [Gymdesk cost article](https://gymdesk.com/blog/gym-management-software-cost)

### Inferences (calculations from the sourced rates) **[ESTIMATE]**
| Method | Per $300 | Effective | Per $225 | 12 members @ $300 /mo | 36 members @ $300 /mo |
|---|---|---|---|---|---|
| Stripe card + Billing | $9.00 + $2.10 = **$11.10** | 3.70% | $8.40 | $133 | $400 |
| Stripe ACH + Billing | $2.40 + $2.10 = **$4.50** | 1.50% | $3.38 | $54 | $162 |
| Stripe card, no Billing (self-built subscriptions via PaymentIntents) | $9.00 | 3.00% | $6.83 | $108 | $324 |
| PushPress Pro card | $8.97 | 2.99% | $6.80 | $108 | $323 |
| PushPress Max card | $8.55 | 2.85% | $6.49 | $103 | $308 |
| Wodify card / ACH | $8.40 / $4.80 | 2.8% / 1.6% | $6.38 / $3.68 | $101 / $58 | $302 / $173 |
| Gymdesk card | $9.00 (+$5/mo acct) | 3.0% | $6.83 | $113 | $329 |
| Mindbody online (field-reported) | $10.65 | 3.55% | $8.03 | $128 | $383 |
| PushPress Free card | $15.27 | 5.09% | $11.53 | $183 | $550 |
- The ACH cap of $5 only applies above $625 per charge, so it doesn't reduce a $225-$300 membership.
- **Total cost comparison for 1 pod:** a custom site + Stripe with mostly ACH costs about $54-$133/mo in processing, about $0-$25/mo in hosting (my estimate; the project already uses Supabase/Netlify-style hosting), and $199/mo for Kisi Pro to get API access, for **about $250-$360/mo**. Gymdesk + door add-on + Kisi Base plus processing costs **about $380-$420/mo**. The custom route wins on fees, and its main advantage is exact slot-window gating. The costs are developer time and maintenance. Incentivizing ACH (for example, setting the advertised price as the ACH price) saves about $6.60 per member per month against cards.

### Gaps
- Stripe's failed-ACH return fee wasn't shown on the pricing page.
- I didn't confirm whether any integrated platform passes ACH through at Stripe-level rates for members, except Wodify (1.5% + 30¢) and MyStudio (1%).

---

## Q5. Insurance: GL, professional, property, business interruption, workers' comp, umbrella; unstaffed/24-hour specifics

### Takeaway
Online-marketplace medians for small gyms are **GL about $825/yr** and **BOP (GL + property) about $1,031/yr** at $1M/$2M limits. However, **an unstaffed key-card gym is a higher-risk class**. K&K's specialty Health Club program rates 24-hour key-card clubs at **double the staffed rate ($14.20 vs $7.10 per $1,000 of sales)**, with a **$1,650 minimum premium**, and some standard and limited-service programs exclude unstaffed operation. A realistic 1-pod budget is **about $1,650-$3,000/yr** for GL + property, plus professional liability if coaching and workers' comp if staffed. The minimum premium likely still dominates at 3 pods.

### Cited Findings
- **Insureon (updated June 11, 2025)**, medians for gyms and fitness studios quoting through Insureon: **General liability $69/mo ($825/yr) at $1M/$2M**. **BOP $86/mo ($1,031/yr) at $1M/$2M, $1,000 deductible**. **Professional liability $42/mo ($503/yr) at $1M/$1M, $500 deductible**. **Workers' comp $102/mo ($1,221/yr)**. Cyber $129/mo (all small businesses, not gym-specific). No property-only or umbrella figures. — [Insureon gym insurance cost](https://www.insureon.com/sports-fitness-business-insurance/gyms-and-fitness-centers/cost)
- Insureon's broader sports/fitness GL median is lower, at $29/mo ($350/yr), and covers mostly instructors and trainers. — [Insureon sports & fitness cost](https://www.insureon.com/sports-fitness-business-insurance/cost)
- **MoneyGeek:** gym insurance averages **about $90/mo ($1,085/yr)** across six coverage types. A small gym with staff and a leased facility could be closer to **$345/mo**. Modeled GL runs $100/mo (ND) to $191/mo (CA). Commercial property runs **$46-$62/mo** by state. These are benchmarks, not quotes. — [MoneyGeek gym cost](https://www.moneygeek.com/insurance/business/fitness-services/gym/cost/); [MoneyGeek gym](https://www.moneygeek.com/insurance/business/fitness-services/gym/)
- **Thimble** BOP median $85.50/mo. — [Thimble fitness cost](https://www.thimble.com/industry/fitness-business-insurance/cost)
- **Gymdesk:** a BOP for a small gym is about $100-$200/mo. **Vagaro:** umbrella is about **$400-$1,000/yr** (a general small-business benchmark). Equipment is covered under property or a BOP rather than a separate policy. — [Gymdesk types of gym insurance](https://gymdesk.com/blog/types-of-gym-insurance); [Vagaro gym insurance guide](https://www.vagaro.com/en-au/learn/gym-insurance-coverage-types-cost-guide)
- **NEXT (ERGO NEXT):** publishes no gym average. For fitness instructors, GL averages $15/mo (91% of customers) and workers' comp $36-$54/mo. — [NEXT fitness instructor cost](https://www.nextinsurance.com/business/fitness-instructor-insurance/cost/); [NEXT fitness studio cost](https://www.nextinsurance.com/business/fitness-studio-insurance/cost)
- **K&K Health Club Basic Service program (2025 rate sheet):** **24-hour key card/pad/code club $14.20 per $1,000 of annual sales** under Option 1 ($1M per occurrence), and $21.30 under the higher-limit option. **Staffed clubs with defined hours: $7.10.** **Minimum premium $1,650** (Option 1) or **$2,750** (higher option). The 2023 key-card rate was $13.65 / $20.48. The program is for gyms with **≤$2M revenue per location**. — [K&K Basic 2025 application](https://www.kandkinsurance.com/getmedia/9740112b-1d43-4760-8da9-20bb1d0c49dd/1804-HealthClub-Basic-2-2025.pdf); [K&K Sadler Basic 2025](https://insure.kandkinsurance.com/sites/Sadler/Documents/1804-SADLER%20HealthClub-Basic-2-2025.pdf); [K&K Basic Service program](https://www.kandkinsurance.com/programs/health-club-insurance/basic-service-health-club-insurance). I couldn't open the encrypted PDFs myself; these figures come from search-engine extracts of them, so confirm them with the broker.
- **K&K Limited Service program:** sources conflict. One extract lists "Unattended/unstaffed 24 hour key card/key pad/key code" as an **exclusion**, and another summary called it eligible. The Full Service program has a $3,000 minimum. — [K&K Limited Service 2023 program sheet](https://insure.kandkinsurance.com/apps/Program%20Sheet/Health_Clubs_Limited%20Service_05-2023.pdf); [K&K Limited 2026 application](https://kandk.prod.affinity.kentico.aon.com/getmedia/128a395c-a74f-444c-9428-c17a572837b6/1371-HealthClub-Lmt_1-2026.pdf)
- **Sports & Fitness Insurance Corp.** is an MGA placing fitness risks with multiple carriers. Minimum premiums vary by facility type, size, and services, and no rate is published. — [Complete Markets: Sports & Fitness fitness centers](https://completemarkets.com/company/sportsfitness/fitness-centers/)
- **Unstaffed-hour conditions:** many standard gym policies exclude or limit coverage during unstaffed hours. One broker says many carriers now require key-card access logs, video of the floor, and emergency communication (a panic button or staffed monitoring line); this is a broker claim, not a published carrier rule. Others recommend a panic system, AED, and surveillance for 24/7 key clubs. Australian industry guidance says the panic alarm should be monitored by the party that can see the CCTV and call emergency services. — [Wexford: 24-hour unstaffed gym insurance](https://www.wexfordins.com/post/24-hour-unstaffed-gym-insurance); [Gymdesk: run a 24-hour gym safely](https://gymdesk.com/blog/how-to-run-24-hour-gym-safely); [American Spa: key card clubs and liability](https://www.americanspa.com/commercial-clubs/key-card-clubs-and-liability-issues); [AusActive unsupervised facilities](https://ausactive.org.au/membership/policies-guidelines-old/recommendations-for-unsupervised-health-and-fitness-facilities/)
- Great American's health and fitness club questionnaire is an example of the underwriting application a broker will send. — [Great American questionnaire](https://www.greatamericaninsurancegroup.com/docs/default-source/specialty-human-services/health-and-fitness-club-questionnaire.pdf?sfvrsn=573d3fb1_5)

### Inferences **[ESTIMATE, applying the sourced rates]**
- **K&K-style GL for unstaffed key-card operation:**
  - **1 pod:** $32,400-$43,200 sales x $14.20/1,000 = $460-$613, so the **$1,650 minimum applies**. With higher limits: $690-$920, so the **$2,750 minimum applies**.
  - **3 pods:** $97,200-$129,600 x $14.20/1,000 = $1,380-$1,840, so **about $1,650-$1,840**. With higher limits: $2,070-$2,760, so **about $2,750-$2,760**.
  - Insurance is therefore largely a fixed cost. 3 pods cost about the same as 1 pod, which strongly favors scaling.
- **Annual insurance budget by tier:**
  - **Low:** about $1,030-$1,650. This is an online BOP at the Insureon median if a carrier accepts the slot-based "reserved hours" model as not truly 24/7 unstaffed, or a specialty minimum premium otherwise.
  - **Mid:** about $2,200-$3,000. Specialty GL minimum $1,650 + property/contents about $550-$750 (MoneyGeek state range) + professional liability $503 if coaching.
  - **High:** about $4,000-$6,500. Higher-limit GL minimum $2,750 + property + professional + umbrella $400-$1,000 + workers' comp about $1,221 if any employee.
- Business interruption/income is normally bundled into a BOP or property policy; I found no standalone gym figure.
- **Landlord limits:** commercial leases commonly require $1M/$2M GL with the landlord as additional insured, and some require $2M/$4M or an umbrella. A higher required limit would move Slot Strength into the higher-limit tier above (about +$1,100/yr at minimum premium). This is my inference; I found no source.
- **Underwriting note:** Slot Strength's model (entry only during a member's reserved window, max 4 people, cameras) is closer to "defined hours, appointment-only" than an open 24/7 key club. A broker may be able to argue for the staffed or defined-hours rate ($7.10). That depends on carrier definitions of "unattended", which is the key question to put to brokers.

### Gaps
- I found no published premium figures from Hiscox, The Hartford, or Sports & Fitness Insurance Corp. for gyms.
- I found no Kansas-specific premium data.
- I found no source on typical Overland Park landlord insurance requirements.
- I couldn't open the K&K PDF text directly to confirm the risk-control conditions for key-card clubs (cameras, AED, panic button).

---

## Q6. Liability waivers: Kansas enforceability and e-waiver tool costs

### Takeaway
Kansas enforces pre-injury releases for ordinary negligence when they are **clear, unequivocal, and conspicuous** and don't violate public policy. A federal court applying Kansas law upheld a **health club (Bally) waiver** in 2003. Releases are strictly construed, and they can't excuse breaches of statutory or public duties. Software cost is small: Smartwaiver starts at **$19/mo**, and most gym platforms include waivers.

### Cited Findings
- **Ko v. Bally Total Fitness Corp. (D. Kan. 2003):** summary judgment for the club. Kansas allows a party to waive negligence liability when the waiver is "clear and unequivocal." The waiver covered sauna injuries. The court distinguished *Belger Cartage* because that clause was less conspicuous and less clearly communicated. This comes from a secondary summary; the full opinion should be pulled. — [Studicata summary of Ko v. Bally](https://www.studicata.com/summaries/united-states-district-court-district-of-kansas/ko-v-bally-total-fitness-corporation-2003-8r4tw7)
- **Walton v. Oz Bicycle Club of Wichita (D. Kan. 1991):** a race release was upheld as a "valid exculpatory agreement." If a person signs freely and knowingly and no fundamental public policy is violated, that choice is respected. — [Recreation-law: Oz Bicycle Club](https://recreation-law.com/tag/wichita/)
- **Kansas Supreme Court framework:** competent parties may contract on their own terms unless the terms are illegal or contrary to public policy. Parties cannot contract out of negligence in performing a legal or public duty (*Hunter*). *Belger Cartage* (1978, 224 Kan. 320) is cited for the rule that using exculpatory clauses to avoid a duty of due care can be contrary to public policy. *Talley v. Skelly Oil* (1967) upheld a clause between parties of equal footing. — [Justia: Belger Cartage (Kan. 1978)](https://law.justia.com/cases/kansas/supreme-court/1978/48-687-1.html); [Studicata: Wille v. Southwestern Bell](https://www.studicata.com/summaries/supreme-court-of-kansas/wille-v-southwestern-bell-tel-company-1976-7tj622); [Fettke v. City of Wichita](https://16jd.kscourts.gov/Cases-Decisions/Decisions/Published/Fettke-v-City-of-Wichita)
- In Kansas, releases are strictly construed; a recreation-law blog reports a federal case where a release failed on its language. — [Recreation-law: health club tag](https://recreation-law.com/tag/health-club-2/)
- **Smartwaiver (official page):** Basic **$19/mo** (up to 100 signed waivers/mo), Starter $55/mo (up to 2,500/mo), $2,030/yr. Another source (Gappsy, Oct 2026) shows $22/$60/$160/$205 tiers, so the sources conflict. — [Smartwaiver pricing](https://smartwaiver.com/pricing); [Gappsy Smartwaiver](https://www.gappsy.com/tools/smartwaiver/)
- WaiverForever and WaiverFile are listed alternatives (pricing on Capterra). — [Capterra WaiverForever](https://www.capterra.com/p/176524/WaiverForever/pricing/); [Capterra WaiverFile](https://www.capterra.com/p/158553/WaiverFile/pricing/)

### Inferences
- **Drafting essentials for Kansas [inference from the cases above]:**
  - The release should be a separate, conspicuous document with a bold heading.
  - It should expressly name "negligence" of the gym and its owners.
  - It should specifically cover unsupervised and unstaffed training, heavy free weights, and solo use of racks.
  - It should not purport to waive gross negligence or statutory duties.
  - The e-signature should be captured with a timestamp, before access credentials are issued.
  - A Kansas attorney should review it, likely as a one-time $500-$1,500 flat fee **[ESTIMATE, unsourced]**.
- For 12-36 members, e-waiver volume is tiny. Waivers built into the custom site (with an audit trail), or included in gym software, likely cost $0 extra. Smartwaiver Basic ($19/mo) is the fallback.

### Gaps
- I found no Kansas appellate (state court) decision specifically on fitness-facility waivers. *Ko* is federal, non-binding, and read via a summary only.
- Whether Kansas enforces waivers against gross negligence wasn't confirmed by a source.

---

## Q7. AED, first aid, and emergency call devices for unstaffed gyms

### Takeaway
**Kansas has no law requiring AEDs in health clubs.** A 2006 bill (SB 511) proposed one but shows no sign of passing. Kansas's AED statute (K.S.A. 65-6149a) gives good-faith users civil immunity, and gives owners immunity tied to guidelines and EMS notification or registration. Insurers and brokers commonly expect an AED, cameras, and a monitored panic or emergency-call system for unstaffed clubs. Budget **about $1,500-$2,100 for an AED**, and **$0-$60/mo** for emergency monitoring.

### Cited Findings
- **2006 Kansas SB 511** would have required health clubs to keep an AED and a qualified operator on site during business hours. No source shows it was enacted, and a state-by-state list says "Kansas – No state mandates." — [2006 SB 511 text](https://kslegislature.org/historical_data/bills/2006/2006_S_Bill_511.pdf); [USA Gymnastics state AED laws](https://members.usagym.org/pages/memclub/biztips/pdfs/stateaedlaws.pdf)
- **K.S.A. 65-6149a:** "Any person who in good faith renders emergency care or treatment by the use of or provision of an automated external defibrillator shall not be held liable for any civil damages." Owner/provider protection depends on maintenance and operation guidelines. Versions differ on whether the AED must be **reported to local EMS** or **registered with the Emergency Medical Services Board**, so check the current text. — [KS Revisor 65-6149a](https://ksrevisor.gov/statutes/chapters/ch65/065_061_0049a.html); [Justia 65-6149a](https://law.justia.com/codes/kansas/2018/chapter-65/article-61/section-65-6149a)
- **2025-26 SB 377** would require cardiac emergency response plans at recreational youth facilities; it is not specific to adult gyms. A September 2026 KCTV5 report found private youth sports facilities across the KC metro have no cardiac-safety requirements. — [SB 377](https://www.kslegislature.gov/li/b2025_26/measures/documents/sb377_00_0000.pdf); [KCTV5 (Sept 2026)](https://www.kctv5.com/2026/09/21/private-youth-sports-facilities-face-no-cardiac-safety-requirements-across-kansas-city-metro/)
- At least 10 states mandate AEDs in fitness centers; Kansas isn't among those named. — [Avive: AEDs in gyms](https://www.avive.life/blog/aed-for-gyms-fitness-facilities); [CDC PAD state law fact sheet](https://www.cdc.gov/dhdsp/policy_resources/pad_slfs.htm)
- **AED prices:**
  - **Philips HeartStart OnSite $1,529-$1,795** at distributors (Staples carries it).
  - **ZOLL AED Plus about $2,082** retail, and $2,840 as a package in an Australian program.
  - Philips FRx $1,505 (San Diego program, 2024).
  - Consumables: Philips 4-year battery about $205, pads about $55-$130 per cycle; ZOLL batteries about $100.
  - 5-year TCO is about $1,992 (OnSite) or $2,404 (ZOLL AED Plus).
  - Sources: [Philips AED shop](https://aedshop.philips.com/us/products/heartstart-onsite-aed.html); [Staples OnSite](https://www.staples.com/philips-heartstart-onsite-automated-external-defibrillator-blue-m5066a/product_24571567); [Allina AED cost grid](https://www.allinahealth.org/uploadedFiles/Content/About_Us/Community_involvement/Initiatives_and_programs/Heart_Safe_Communities/Automated_external_defibrillators/AED-cost-analysis-grid.pdf); [San Diego Philips FRx price list (2024)](https://sandiego.gov/sites/default/files/2024-07/philips-frx-onsite-aed-pricing-sdphb.pdf); [scienceinsights AED cost](https://scienceinsights.org/how-much-is-an-aed-new-used-and-leasing-prices/)
- **Emergency call / panic:** business alarm systems cost about **$1,000-$2,500 plus $400 installation** (Walmart Business) or $1,500-$3,000 (Vivint). Professional monitoring is **$25-$60/mo**, and self-monitoring $0-$25/mo. A monitored personal pendant is at least $240/yr per subscriber. SimpliSafe sells business monitoring plans and panic buttons. Panic alarms should be monitored by a party that can see CCTV and dispatch emergency services (AusActive). — [Walmart Business: small business alarms](https://me.walmart.com/content/b2b/en_us/articles/security-alarm-systems-for-small-business.html); [Vivint alarm monitoring cost](https://www.vivint.com/resources/article/how-much-does-alarm-monitoring-cost); [SimpliSafe business monitoring](https://simplisafe.com/business/choose-monitoring); [SimpliSafe panic button](https://simplisafe.com/panic-button); [AusActive guidance](https://ausactive.org.au/membership/policies-guidelines-old/recommendations-for-unsupervised-health-and-fitness-facilities/)

### Inferences **[ESTIMATE]**
- **1 pod upfront:** AED $1,529-$2,082 + wall cabinet and signage, plus a first-aid kit (about $150-$300), plus a DIY wireless panic button and alarm system (about $200-$600) = **about $1,900-$3,000**.
- **1 pod monthly:** $0-$60 for monitoring, plus about $10-$20 for AED pad and battery reserve.
- **3 pods in one site:** a single AED still likely suffices for one small room. Add 1-2 more panic buttons at the racks.
- A low-cost alternative to a monitored panic system is a fixed emergency phone or cellular "call 911" button plus a member-app SOS. Whether insurers accept that is a broker question.

### Gaps
- I found no published monthly rate specifically for a commercially monitored panic button.
- The current text of 65-6149a (registration vs notification) wasn't retrieved verbatim.
- Kansas or Overland Park fire code requirements for small fitness occupancies weren't researched.

---

## Q8. Business internet in Overland Park

### Takeaway
Google Fiber serves Overland Park. **Google Fiber Business 1 Gig is about $100/mo**, and Business 2 Gig $250. Spectrum Business promotional pricing is **about $50-$65/mo for 500 Mbps**. AT&T Business Fiber is **about $60-$140/mo**, and AT&T Internet Air for Business about $50. **Budget $65-$120/mo**, plus an optional about-$20/mo LTE or 5G backup, since door access and cameras depend on the connection.

### Cited Findings
- Google Fiber lists Overland Park among its Kansas service cities. — [Google Fiber Kansas](https://fiber.google.com/states/kansas)
- **Google Fiber Business 1 Gig $100/mo**, unchanged through Apr-Jun 2026 per a price tracker, and the same price in Google's 2022 announcement. **Business 2 Gig $250/mo.** The Network Box serves as a router. — [findcheapbroadband Google Fiber prices](https://findcheapbroadband.com/compare-broadband/google-fiber-prices/); [Google Fiber blog 2022](https://fiber.googleblog.com/2022/03/your-business-now-even-faster.html); [Google Fiber Business](https://fiber.google.com/business/)
- **Spectrum Business:** 500 Mbps Premier at a $50/mo online promotion (Aug 2026), or $65/mo elsewhere. Gig is $90-$115/mo. Wireless backup add-on is $20/mo. Service is month-to-month. **AT&T Business Fiber:** 300 Mbps from $60/mo, 500 Mbps $100/mo (Aug 2026), 1 Gig $140/mo. Internet Air for Business is $50/mo. — [business.org Spectrum review 2026](https://www.business.org/services/internet/spectrum-business-internet-review); [highspeedinternet business guide](https://highspeedinternet.com/resources/business-internet-guide); [business.org AT&T review 2026](https://www.business.org/services/internet/att-business-internet-review); [AT&T Fiber Overland Park](https://www.att.com/local/fiber/kansas/overland-park)

### Inferences
- Cloud cameras (Rhombus/Verkada) and Kisi use little bandwidth, so the entry tiers are enough. Upload speed matters for remote video viewing, which favors symmetric fiber (Google or AT&T). **[ESTIMATE]**
- Budget **about $65-$100/mo for 1 pod or 3 pods** (the same line), plus **about $20/mo for cellular failover** so members aren't locked out during an outage. Kisi readers support offline/BLE modes, but I didn't verify how. **[ESTIMATE]**

### Gaps
- I found no address-level availability or current official Google Fiber business price page for Overland Park.
- Installation fees and taxes weren't captured.

---

## Q9. Recommended stacks: low / mid / premium, upfront and monthly totals (1 pod and 3 pods)

### Takeaway
**1 pod:** about **$3.7-5.6K upfront and $200-$330/mo** (Low, DIY Ubiquiti + custom site + Stripe ACH), about **$6.8-10.4K and $500-$1,125/mo** (Mid, Kisi + Rhombus + integrated booking or custom site with Kisi API), or about **$10.5-18K and $1,050-$1,450/mo** (Premium, integrator-installed Verkada/Avigilon + Mindbody + full insurance). Going to 3 pods adds relatively little fixed tech and insurance cost. Payment processing becomes the largest variable cost.

### Cited Findings
- All unit prices used below are sourced in Q1-Q8. Totals are my roll-ups.

### Inferences: stack definitions and roll-ups **[ESTIMATE, built from sourced unit prices; installation labor, consoles, lock hardware, and monitoring bundles are estimates]**

**LOW: "Owner-built"**
- Access: UniFi Access G3 starter kit + Cloud Gateway, plus an electric strike or maglock. Time windows come from the custom booking site through an API or Seam (unverified).
- Cameras: UniFi Protect, 4x G5 Dome, local NVR, no subscription.
- Booking/billing: custom site (existing Supabase/Netlify stack) + Stripe Billing, with ACH encouraged. Waivers are built into the site.
- Safety: Philips OnSite AED, first-aid kit, self-monitored panic button.
- Internet: Spectrum $50-65 or Google Fiber $100.
- Insurance: BOP at the Insureon median ($1,031/yr) if the carrier accepts the model. Otherwise the specialty minimum is $1,650/yr.

**MID: "Kisi + Rhombus"**
- Access: Kisi Controller Pro 2 + Reader Pro 2, professionally installed. Kisi **Pro $199/mo** if using the custom site via API, or Kisi Base/Standard $99-$149 plus **Mindbody or Glofox** for native booking windows.
- Cameras: Rhombus, 4x R120, Professional license $149/yr each.
- Booking/billing: custom site + Stripe, or Glofox Essential ($99/mo in year 1, $275 after).
- Safety: AED, plus a professionally monitored alarm with panic buttons ($30-$60/mo).
- Insurance: specialty GL at the $1,650 minimum + property about $650 + professional liability $503.

**PREMIUM: "Integrator turnkey"**
- Access: Avigilon Alta / Verkada / Brivo, integrator-installed at $2,500-$5,000 per door, about $20-$60/mo per door.
- Cameras: Verkada, 4 cameras at about $1,000 each plus $249/yr each, professionally installed.
- Software: Mindbody (about $250-$360/mo) with Kisi- or Alta-style booking integration, plus Smartwaiver.
- Safety: ZOLL AED + monitored panic and intrusion.
- Insurance: higher-limit GL ($2,750 minimum) + property + professional + umbrella + workers' comp (1 part-time staff).

**1 POD: 1 door, 4 cameras, 12 members at $300 avg**
| Line | Low upfront | Low /mo | Mid upfront | Mid /mo | Premium upfront | Premium /mo |
|---|---|---|---|---|---|---|
| Access control | $750-$1,450 | $0 | $1,300-$2,800 | $99-$199 | $2,500-$5,000 | $20-$60 |
| Cameras | $1,000-$1,300 | $0 | $2,700-$3,100 | $50 | $4,000-$5,500 | $83 |
| Booking/billing software | $0 (owner-built) | $0-$25 hosting | $0 | $0-$275 | $0-$1,250 onboarding | $250-$360 |
| Payment processing (12 x $300) | — | $54 (ACH) | — | $54-$133 | — | $108-$128 |
| E-waiver | $0 | $0 | $0 | $0-$19 | $0 | $19-$55 |
| AED / first aid / panic | $1,900-$2,300 | $10 | $2,300-$3,000 | $40-$80 | $3,000-$4,500 | $60-$80 |
| Internet | $0 | $50-$100 | $0 | $65-$120 | $0-$200 | $100-$140 |
| Insurance (annual / 12) | — | $86-$138 | — | $185-$250 | — | $400-$540 |
| Waiver legal review (one-time) | $0-$500 | — | $500-$1,500 | — | $1,000-$1,500 | — |
| **Total** | **about $3,650-$5,550** | **about $200-$330** | **about $6,800-$10,400** | **about $495-$1,125** | **about $10,500-$17,950** | **about $1,040-$1,445** |

**3 PODS IN ONE SITE: about 2 doors, about 8 cameras, 36 members at $300 avg**
| Line | Low upfront | Low /mo | Mid upfront | Mid /mo | Premium upfront | Premium /mo |
|---|---|---|---|---|---|---|
| Access control | $1,100-$2,300 | $0 | $2,100-$4,300 | $199-$299 (Pro + extra door) | $5,000-$10,000 | $40-$120 |
| Cameras | $1,700-$2,300 | $0 | $4,400-$6,200 | $100 | $8,000-$11,000 | $166 |
| Booking/billing software | $0 | $0-$25 | $0 | $0-$275 | $0-$1,250 | $250-$360 |
| Payment processing (36 x $300) | — | $162 (ACH) | — | $162-$400 | — | $323-$383 |
| E-waiver | $0 | $0 | $0 | $0-$19 | $0 | $19-$55 |
| AED / first aid / panic | $2,100-$2,600 | $10 | $2,500-$3,300 | $40-$80 | $3,300-$5,000 | $60-$80 |
| Internet | $0 | $65-$100 | $0 | $65-$120 | $0-$200 | $100-$140 |
| Insurance (annual / 12) | — | $138-$155 | — | $240-$290 | — | $420-$600 |
| **Total** | **about $4,900-$7,200** | **about $375-$450** | **about $9,000-$13,800** | **about $805-$1,580** | **about $16,300-$27,450** | **about $1,380-$1,900** |

Notes on the roll-ups:
- **Processing is the largest variable cost.** At 36 members, card-heavy Stripe + Billing costs about $400/mo versus about $162/mo on ACH, so the payment mix matters more than the software choice.
- **Insurance is mostly fixed** because of minimum premiums. The K&K key-card rate puts 3 pods at about $1,650-$1,840/yr, versus $1,650 for 1 pod.
- **Software is mostly flat:** every tier listed stays at its lowest band under 50 members.
- Kisi's free-controller promotion, if still available, cuts about $850 from the Mid upfront cost.
- In the Premium tier, workers' comp (about $1,221/yr) applies only if there is staff; remove it if owner-only.

### Gaps
- Contractor installation labor for an electric strike or maglock, low-voltage cabling, and camera mounting in Overland Park is unsourced. These are my estimates, and they are the largest uncertainty in upfront totals.
- Whether one Kisi license covers 2 doors at Pro ($199 includes 2 doors per the page) or needs an add-on at Base/Standard depends on plan.
- I could not open the K&K PDFs directly, and Kansas-specific quotes are needed for insurance. Ask at least two brokers: one specialty (K&K / Sports & Fitness Insurance Corp) and one marketplace (Insureon / NEXT). Disclose the slot-only, max-4-occupant, camera-monitored model so the business is rated as "defined hours" rather than "24-hour unattended" if possible.
