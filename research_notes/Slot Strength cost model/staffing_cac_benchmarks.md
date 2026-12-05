# Staffing, CAC, Churn and Financial Benchmarks for Slot Strength (Overland Park, KS)

Model context used in the math below: one pod = 4 racks = 12 members (3 weekday slots x 4 racks). Sunrise 6–8 AM $300, Flex 10 AM–3 PM $225, Sunset 5–7 PM $300 gives $3,300/month ($39,600/yr) at 100% occupancy. Open slot-hours are about 9 h/weekday, roughly 195 h/month (9 h x 21.7 weekdays). Three pods = $9,900/month ($118,800/yr).

Labels: **[SOURCED]** = number taken from the cited source. **[ESTIMATE]** = my own arithmetic or judgment built on sourced inputs. Vendor-blog numbers are flagged as such. They are directional, not audited.

## 1. Staffing: Kansas City wages and owner-operated vs part-time coach

### Takeaway
BLS May 2025 data puts KC-metro fitness trainers at an $18.54/h median and $21.48/h mean. Janitors earn about $17.48/h median. Even a coach covering only the Sunrise and Sunset slots would cost roughly 60–75% of one pod's full revenue, so a single pod only works owner-operated and unstaffed, with contract cleaning. Paid coaching becomes affordable at about 3 pods, or as a separately priced add-on.

### Cited Findings
- **[SOURCED] BLS OEWS, May 2025, Kansas City MO-KS MSA (area 28140). Pulled from the BLS public API, series OEUM0028140000000xxxxxxdd.** ([BLS OEWS KC MSA](https://www.bls.gov/oes/current/oes_28140.htm); [BLS KC wage release, Aug 2026](https://www.bls.gov/regions/mountain-plains/news-release/2026/occupationalemploymentandwages_kansascity_20260811.htm))

  | Occupation (SOC) | KC employment | 10th pct | 25th pct | Median | Mean | 75th pct | 90th pct |
  |---|---|---|---|---|---|---|---|
  | Exercise Trainers & Group Fitness Instructors (39-9031) | 3,210 | $13.63 | $14.70 | $18.54 | $21.48 (annual mean $44,690) | $26.19 | $32.70 |
  | Amusement & Recreation Attendants (39-3091), the "gym attendant" proxy | 3,490 | $10.82 | $13.06 | $13.79 | $14.40 | n/a | n/a |
  | Janitors & Cleaners (37-2011) | 12,950 | $14.52 | $15.26 | $17.48 | $18.24 | $19.48 | n/a |
  | Maids & Housekeeping Cleaners (37-2012) | 5,030 | $14.39 | $15.04 | $16.79 | $17.03 | n/a | n/a |
  | Recreation Workers (39-9032) | 2,250 | $13.75 | $14.44 | $16.87 | $17.52 | n/a | n/a |
  | All occupations, KC MSA | n/a | n/a | n/a | $24.44 | $31.99 | n/a | n/a |

- **[SOURCED]** Comparison for 39-9031, May 2025: national mean $25.20/h and median $22.67/h. Kansas statewide median $17.26/h. Missouri statewide median $17.52/h. (Same BLS API pull: series OEUN000000000000039903103/08, OEUS200000000000039903108, OEUS290000000000039903108.) The KC trainer median is about 18% below the national median. — [BLS OEWS](https://www.bls.gov/oes/current/oes_28140.htm)
- **[SOURCED]** Prior year for reference: BLS OOH national median for fitness trainers, May 2024, was $46,180/yr ($22.20/h). — [BLS OOH](https://www.bls.gov/ooh/personal-care-and-service/fitness-trainers-and-instructors.htm)
- **[SOURCED]** Local job-posting pay ranges, 2025–2026 (from search results; Indeed pages themselves were not retrieved):
  - The Exercise Coach, Overland Park/Prairie Village, full- and part-time "Health and Fitness Coach": $16–$23/h — [CareerPlug](https://exercise-coach-careers.careerplug.com/jobs/3150462), [CareerBuilder PT listing](https://www.careerbuilder.com/job-details/part-time-health-and-fitness-coach-overland-park-ks--41fb6fd4-618f-43e5-beb4-e2330e4543ce)
  - BridgeFit, Overland Park, full-time trainer for adults 40+: $20–$30/h — [BridgeFit](https://bridgefit.applytojob.com/apply/o4HOTQ8NpT/Personal-TrainerFitness-Coach-Paid-Vacation-Career-Growth-Adults-40)
  - Fitness Together, Overland Park: trainers start at $20–$26/h — [Fitness Together](https://fitnesstogether-wellbizbrands.icims.com/jobs/19461/personal-trainer/job)
  - Blue Valley Recreation Commission, personal trainer: $35/h on weekday evenings — [Blue Valley Rec](https://www.bluevalleyrec.org/pt)
  - Salary.com, Kansas statewide personal trainer average: $64,154/yr (~$31/h), May 2026. This is a modeled estimate, not survey data. — [Salary.com](https://www.salary.com/research/salary/benchmark/personal-trainer-salary/ks)
- **[SOURCED]** Client-side prices: Overland Park CrossFit charges $90 for a 1-hour 1:1 session, or $749 for ten. — [OP CrossFit pricing](https://overlandparkcrossfit.com/pricing/). Thumbtack says OP personal trainers cost $35–$90/h. — [Thumbtack](https://www.thumbtack.com/ks/overland-park/personal-trainers)

### Inferences
- **[ESTIMATE] Loaded coach rate:** $20–$26/h wage, the range most local postings cluster in and roughly the KC 50th–75th percentile. Adding about 10–12% employer burden (FICA, unemployment insurance, workers' comp; the burden % is my assumption, not sourced) gives $22–$29/h loaded. Mid-case: $24/h.
- **[ESTIMATE] Coverage cost for one pod** (revenue $3,300/month at 100% occupancy):
  - Coach present for every open slot-hour (about 195 h/month): about $4,300–$5,700/month, which is **130–170% of revenue**. Not viable.
  - Coach on Sunrise and Sunset only (4 h/day, about 87 h/month): about $1,900–$2,500/month, which is **58–76% of revenue**. Not viable at one pod.
  - At 3 pods ($9,900/month), the same Sunrise and Sunset coverage would be about **19–25% of revenue**. That is plausible, and it sits inside the typical club payroll share (see Gaps).
  - A head coach at 10 h/week, used for onboarding, programming and form checks rather than continuous floor coverage: about 43 h/month x $24 ≈ $1,050/month. That is about 32% of one pod's revenue and about 11% at three pods.
- **[ESTIMATE] Cleaning:** 4–6 h/week at the janitor median of $17.48 plus burden (about $19.50/h loaded), or a contractor at about $20–$25/h. Either way roughly **$350–$650/month**, which is 11–20% of one pod's revenue and 4–7% at three pods. A cleaning contractor is likely cheaper per hour than a W-2 employee once supervision is counted.
- **[ESTIMATE] Owner-operated:** costs no cash, but a family office will discount sweat equity. I recommend the model impute owner time, for example 8–10 h/week x $25–$30/h ≈ $900–$1,300/month, as a "manager" line so the returns are not flattered. Show it as a separate line that can be toggled off.
- **Does the $225–$300 price imply coaching?** Locally, $165–$250/month buys coached group or semi-private training (see section 2). Buyers will benchmark Slot Strength against coached offerings. An uncoached $300 product has to win on guaranteed equipment, privacy, and schedule certainty alone. The model should either (a) include light coaching touchpoints, such as monthly programming or an assessment, or (b) price coaching as a paid add-on, rather than assume floor coaching.

### Gaps
- Indeed and Glassdoor OP-specific wage pages were not retrieved. Posting ranges come from CareerPlug, CareerBuilder and employer sites instead.
- BLS has no "strength coach" SOC code. 39-9031 is the closest proxy and mixes group-fitness instructors with personal trainers.
- The 39-3091 percentiles above the median and 37-2012 percentiles above the 25th were not pulled.
- An HFA payroll-as-%-of-revenue benchmark was not accessible; the 2025 HFA report is behind a member login.

## 2. Local price comparison: is $300/month for a reserved rack credible in Overland Park?

### Takeaway
$300 is above Life Time Overland Park's $199 starting price, about 2x OP CrossFit's coached unlimited plan ($165), and roughly 5–20x the 24-hour gyms ($10–$45). It sits in the same band as coached semi-private training ($180–$400). It is credible only as a premium "guaranteed rack + privacy" product for a narrow, time-constrained buyer. Flex at $225 is the most exposed tier, since Life Time costs less and includes far more.

### Cited Findings
- **[SOURCED] Life Time Overland Park:** adult membership "starting at $199/month", month-to-month, 30 days' notice to cancel. Day pass $50. Semi-private Pilates and other training cost extra. — [Life Time OP memberships](https://www.lifetime.life/locations/ks/overland-park/memberships.html); [Life Time OP](https://www.lifetime.life/life-time-locations/ks-overland-park)
- **[SOURCED] Overland Park CrossFit:** $165/month unlimited (CrossFit, BURN and Barbell classes, all coached). Drop-in $25. One-week pass $80. 1:1 personal training $60 (30 min), $75 (45 min), $90 (60 min), or $749 for 10 one-hour sessions. — [OP CrossFit pricing](https://overlandparkcrossfit.com/pricing/)
- **[SOURCED] Planet Fitness, Overland Park (3 locations):** from $15/month. — [Planet Fitness OP Metcalf](https://www.planetfitness.com/gyms/overland-park-metcalf-ks/offers)
- **[SOURCED] Crunch Fitness:** Olathe, KS plans at $9.99, $24.99 and $29.99/month plus a $75 enrollment fee. Kansas City, MO tiers run $9.99–$29.99. No OP-specific Crunch page was found. — [Crunch Olathe](https://www.crunch.com/join/olathe); [Crunch KC](https://crunch.com/locations/kc-mo)
- **[SOURCED, third-party] Anytime Fitness, Overland Park:** Wellhub shows a $37.99/month starting plan at the W 76th & Metcalf club. Official AF pages do not publish prices. — [Wellhub AF OP](https://wellhub.com/en-us/search/partners/RvuHpU9YxrUnVoep2ck6WdZcqOpj-WIC8sRIp8nMuz3fGWMVLWNKk6_NuP377jdj)
- **[SOURCED] Fitness Factory KC, Overland Park:** $45/month, 24/7 access. — [Fitness Factory KC](https://fitnessfactorykc.com/)
- **[SOURCED, undated directory review] Stone and Barbell Club, Overland Park:** "upwards of $60 a month". Olympic lifting, powerlifting and strongman equipment. — [WorldOrgs listing](https://usa-services.worldorgs.com/catalog/overland-park/gym/stone-and-barbell-club)
- **[SOURCED] Rising Strength KC, Overland Park:** a private strength and performance facility offering open gym and personal training. Direct pricing was not found; it appears on Wellhub. — [Wellhub Rising Strength KC](https://wellhub.com/en-us/search/partners/rising-strength-kc/)
- **[SOURCED, aggregator] Semi-private and small-group strength (The Exercise Coach, which has an OP/Prairie Village studio):** about $25–$31/session for groups of up to 4. "Coach share" packages run roughly $179–$249/month for 2 sessions/week, and 1:1 runs about $299–$399/month. An older (Dec 2023) estimate was about $300/month. — [ThePricer](https://www.thepricer.org/how-much-does-the-exercise-coach-cost/); [BiologyInsights](https://biologyinsights.com/how-much-does-the-exercise-coach-cost/)
- **[SOURCED, aggregator] Leawood personal-training monthly programs** "often range from $200–$400 depending on frequency and trainer experience". Groupon says most OP gym memberships run about $25–$70/month. — [Groupon Leawood](https://www.groupon.com/local/leawood-ks/gyms); [Groupon OP](https://www.groupon.com/local/overland-park/gyms)
- **[SOURCED] PrimeTime Personal Training, Overland Park:** small groups of 4–6, estimated price $55 per session on Thumbtack. — [Thumbtack](https://thumbtack.com/ks/overland-park/personal-trainers/primetime-personal-training-overland-park/service/377707552961126408)
- **[SOURCED] Private studio rental:** Peerspace says Kansas City fitness-studio venues average **$117/hour** and training rooms about **$68/hour**. These are whole-room, event-style rentals. — [Peerspace KC fitness studio](https://www.peerspace.com/venues/kansas-city--mo/fitness-studio); [Peerspace KC training room](https://www.peerspace.com/venues/kansas-city--mo/training-room)

### Inferences
- **[ESTIMATE] Effective price per visit:** at $300/month, a member who uses every weekday slot (about 21.7 visits) pays about $13.80/visit. At a realistic 3x/week (about 13 visits) it is about $23/visit, and at 2x/week (about 8.7 visits) about $35/visit. Typical users will feel like they are paying $23–$35 per uncoached session. That is close to the coached Exercise Coach per-session price ($25–$31) and above OP CrossFit's $25 coached drop-in. **Value perception is the core risk.** Messaging has to sell certainty (a guaranteed rack in a 4-person room), not cost per visit.
- **[ESTIMATE] Price ladder in Overland Park:**
  - $10–$45: 24-hour and big-box gyms
  - about $60: barbell club
  - $165: coached CrossFit, unlimited
  - $199+: Life Time
  - $180–$400: semi-private and PT programs
  - $225–$300: Slot Strength

  Slot Strength prices like a coached product while delivering an access product.
- **[ESTIMATE]** Flex ($225, 10 AM–3 PM) competes with Life Time ($199, all-day, full amenities) for remote and hybrid workers. It is the tier most likely to fill slowly. Model separate occupancy for Flex.
- **[ESTIMATE]** The scarcity rule ("miss it, lose it") and the small 12-member cap support a premium, but they also make it easier for a member to justify cancelling. See section 4.

### Gaps
- Official OP pricing was not found for Anytime Fitness, Crunch Overland Park, Rising Strength KC, Stone and Barbell Club (only an undated $60 figure), or any OP private-studio rental by the hour.
- The Exercise Coach OP location's actual prices are unconfirmed; the figures above are national aggregator estimates.
- No OP gym was found selling a reserved or guaranteed rack, so there is no direct local price anchor for the concept.

## 3. Customer acquisition cost (CAC) and marketing budgets

### Takeaway
Gym-specific benchmarks put Facebook cost per lead (CPL) at about $15–$25, rising to $35–$53 in competitive or "health & fitness" categories. Cost per paying member runs about $100–$150 in standard markets and $500+ in competitive metros. Marketing spend benchmarks range from 2–12% of revenue at maturity to 12–20% for new studios. Because a pod only needs about 12–20 sales a year, marketing is better modeled as a fixed launch budget plus CAC per member than as a % of revenue.

### Cited Findings
- **[SOURCED, consultant] Two-Brain Business (May 2026):**
  - Industry-standard CPL $15–$25. Target under $15. Competitive metros $35–$50.
  - About 50% of leads book an intro.
  - Cost per new client $100–$150 in standard markets, $500+ in competitive metros.
  - Starting ad budget $5–$10/day ($150–$300/month), targeting 50,000–100,000 people within a 4–5 mile radius, ages 30–60.
  - Source: client experience, not a published study.

  — [Two-Brain paid ads guide 2026](https://twobrainbusiness.com/paid-ads-guide/)
- **[SOURCED, secondary] WordStream/LocaliQ 2025 Facebook benchmarks, Health & Fitness category** (726 US lead campaigns, Apr 2024–Jun 2025): median CPL about $53, versus about $28 across all industries. At 45% vs 10% lead-to-join rates, the same $53 CPL becomes about $118–$530 per joined member. — [WebTonic fitness Facebook ads statistics](https://www.webtonic.io/blog/fitness-facebook-ads-statistics)
- **[SOURCED, vendor] Other per-member acquisition ranges:** $30–$80 and $50–$150 for trial-based funnels. — [MyFitHive gym CAC](https://myfithive.com/blog/view/gym-customer-acquisition-cost); [Rework social ads](https://resources.rework.com/libraries/gym-fitness-growth/social-media-ads-fitness-studios)
- **[SOURCED, illustrative] Athletech News (Aug 2026):** worked studio example with $180 acquisition cost, $40/month contribution and 5-month average tenure, which barely pays back. — [Athletech News](https://athletechnews.com/one-in-two-studios-isnt-profitable-its-not-a-marketing-problem-its-a-math-problem/)
- **[SOURCED] Marketing as % of revenue:**
  - ClassPass and Mindbody recommend **12–20% of gross revenue** for newer studios. — [ClassPass AfterClass](https://classpass.com/partners/blog/how-to-determine-your-studios-marketing-budget); [Mindbody guide (PDF)](https://www.mindbodyonline.com/sites/default/files/public/education/learning-assets/Want%20to%20Open%20a%20Fitness%20Studio%3F.pdf)
  - Gymdesk cites a 2023 IHRSA survey with a typical marketing budget of **2–12% of revenue**. — [Gymdesk](https://gymdesk.com/blog/how-much-do-gyms-spend-on-marketing)
  - Stackmatix suggests **5–10%** of gross for advertising alone. — [Stackmatix](https://stackmatix.com/blog/gym-ad-budget-by-type)

### Inferences
- **[ESTIMATE] Year-1 gross adds for one pod:** about 12 seats to fill. With mid-case churn (3.5%/month on about 11 members, so about 4–5 replacements a year) and about 15–20% early attrition among new joiners (section 4), expect about **16–20 gross new members in year 1** and about **5–7 a year** in steady state.
- **[ESTIMATE] Year-1 acquisition spend:** at $100–$400 CAC, about $1,600–$8,000 for one pod, or **4–20% of year-1 potential revenue**. That matches the 12–20% "new studio" guidance at the mid-to-high end.
- **[ESTIMATE] Steady-state marketing:** about 5–7 adds/year x $200 ≈ $1,000–$1,400/year, roughly **3–4% of one pod's revenue**. Add a fixed floor for software, website and Google Business Profile.
- **[ESTIMATE] Close rate for a $200+ offer:** Two-Brain assumes about 50% of leads book an intro; the WebTonic scenarios span 10–45% lead-to-join. For a $300 uncoached product, use 10–25% lead-to-member. A free trial session in the actual rack is probably the highest-converting step (my judgment; no data found).
- **[ESTIMATE]** A 12-seat pod is a waitlist problem, not a mass-marketing problem. A presale or founding-member list (section 4) and referral credit (for example, one month free) likely beat paid social on CAC. No sourced referral-program benchmark was found.

### Gaps
- No primary, audited fitness CAC study was found. All per-member CAC figures come from vendors or consultants.
- No Google Ads (search) CPC or CPL benchmark specific to gyms was retrieved.
- No published referral-program conversion benchmarks were found for boutique fitness.
- No benchmark exists for lead conversion on an uncoached, high-ticket access product, as opposed to coached programs.

## 4. Retention, churn and ramp to capacity

### Takeaway
The best primary anchor is HFA's 66.4% annual retention (2024 data), about 3.3% monthly churn. Vendor benchmarks for small and boutique gyms are 2–3.5%/month after day 90 (elite under 3%, acceptable under 5%), with about 1 in 5 new members quitting within 90 days. Small gyms typically ramp to break-even in 6–18 months, and presales can cut that by 4–6 months. No audited ramp curve (months to 50/80/100%) exists.

### Cited Findings
- **[SOURCED, primary] Health & Fitness Association (HFA, formerly IHRSA) 2025 Fitness Industry Benchmarking Report** (published Sept 30, 2025; 2024 data; 175 companies, 114 US; 17,000+ facilities): member retention **66.4%**, median revenue growth 9.9%, net membership growth 5.5%. — [HFA 2025 Benchmarking Report](https://www.healthandfitness.org/?p=4431)
- **[SOURCED, older]** The IHRSA 71.4% annual retention figure dates from 2015 data and is outdated. — [Gymdesk retention benchmarks](https://gymdesk.com/blog/gym-retention-rate-benchmarks)
- **[SOURCED, vendor data] Gymdesk Benchmark 2026** (4,594 gyms, mostly martial arts; 801,000 memberships):
  - 2–3.5% monthly churn for members past day 90.
  - Nearly 1 in 5 new members quit within 90 days.
  - Members visiting 3+ times a week: 23.2% cancelled within 24 months. Members visiting less than once every two weeks: 44.2%.
  - Among memberships that end, the typical one lasted 3 months.

  — [Gymdesk](https://gymdesk.com/blog/gym-retention-rate-benchmarks)
- **[SOURCED, vendor]** Xplor Mariana Tek boutique data (Oct 2025): retention holds above 90% from visit five. ABC Fitness, Jan–May 2026 vs 2025: studio cancellations down 6%, gym cancellations up 8%. — [Gymdesk](https://gymdesk.com/blog/gym-retention-rate-benchmarks)
- **[SOURCED, vendor]** PushPress monthly churn tiers: Elite under 3%, Strong 3–4%, Good under 5%; boutique annual retention target 75–80%. Exercise.com estimates boutique annual churn at about 20–30%. — [PushPress](https://www.pushpress.com/blog/gym-member-retention-guide); [Exercise.com](https://www.exercise.com/grow/what-is-the-average-gym-membership-churn-rate)
- **[SOURCED, older/academic]** UK health-club data (Hillsdon, 2013–2015): cancellation risk falls about 20% for each month with at least one visit. — [Gymdesk](https://gymdesk.com/blog/gym-retention-rate-benchmarks)
- **[SOURCED, vendor/consultant] Ramp:**
  - CrossFit and specialty boxes break even in 6–18 months (another source says 1–2 years). Most gyms ramp over 6–12 months.
  - Gyms opening with 50–100 pre-committed members reach break-even 4–6 months earlier.
  - A presale reaching 45–50% of ramped membership can put a studio on a path to break-even within about 3–6 months.
  - Break-even often lands at about two-thirds of full-ramp membership.

  — [Athletech 90-day presale playbook](https://athletechnews.com/the-90-day-presale-playbook/); [Verve Fitness break-even](https://www.vervefitness.com.au/blogs/all/gym-business-plan-break-even); [Zenoti how to open a gym](https://www.zenoti.com/thecheckin/how-to-open-a-gym-complete-guide)

### Inferences
- **[ESTIMATE]** 66.4% annual retention converts to about **3.35%/month** churn (1 − 0.664^(1/12)). Use 3.5% as the mid case.
- **[ESTIMATE]** Slot Strength has unusual churn drivers:
  - Upward pressure: "miss it, lose it" penalises irregular attendees, the 44%-cancel cohort. High price relative to local alternatives makes cancellation easy to rationalize. Fixed schedules break when a member's job or kids' schedule changes.
  - Downward pressure: a reserved, social 4-person slot creates commitment and accountability, similar to the high-frequency cohort with 23% 24-month cancellation. Boutique and studio data show lower churn than big-box.

  Net: model the mid case at 3.5% and stress-test 5–6%.
- **[ESTIMATE]** Because capacity is only 12, each departure costs 8.3% occupancy. Even 3%/month churn means about 4–5 departures a year. With about a 1-month refill lag, steady-state occupancy tops out around **92–97%**, not 100%, unless a waitlist exists.
- **[ESTIMATE]** The ramp is small in absolute terms: 12 members, versus 100–200 at a CrossFit box. A founding-member presale of 6 members (50%) before opening is realistic and matches the "45–50% presale" guidance. The tail (Flex seats) may still take 6–12 months.

### Gaps
- No audited or primary source gives months to 50%/80%/100% occupancy for small gyms. All ramp figures are vendor or consultant heuristics.
- ClubIntel, Mindbody, and the PushPress/Wodify state-of-industry churn tables were not directly retrieved.
- No CrossFit-specific churn data was retrieved.
- No churn data exists for reserved-slot or appointment-only access products.

## 5. Comparable models and unit economics: rent %, EBITDA, revenue/sq ft, FDDs

### Takeaway
Industry rules of thumb put rent at 10–15% of mature revenue (boutique studios often 19–23%) and median club EBITDA at about 21–24%. Small-format franchises gross $280k–$450k per unit on $260k–$970k of initial investment. Slot Strength's revenue per pod ($39.6k/yr) is an order of magnitude smaller, so rent and fixed costs per pod are what decide viability.

### Cited Findings
- **[SOURCED via secondary; primary behind login] HFA 2025 report EBITDA:** median **23.6%** all respondents, **21.3%** US, and about **32%** for the higher-profit half. — [summarized in search results citing HFA](https://www.healthandfitness.org/?p=4431). *Caveat:* I could not see these numbers on the public HFA page; verify before quoting to investors.
- **[SOURCED, older (2015)]** IHRSA: studios averaged a 24% EBITDA margin, versus 16–20% for traditional clubs. — [Health Club Management, "Boutique boom"](https://www.healthclubmanagement.co.uk/health-club-management-features/Industry-research-Boutique-boom/31471)
- **[SOURCED, vendor/older] Rent as % of revenue:** rule of thumb at or below 15% of mature revenue, with above 20% eroding margins quickly. Another guide says 10–15%. Boutique figures run 19–23%, and an older UK study found studios averaging 21%. — [Zenoti gym profit margins](https://www.zenoti.com/thecheckin/fitness/gym-profit-margins-revenue-streams); [Glofox economics of owning a gym](https://www.glofox.com/blog/economics-of-owning-a-gym); [Sports Management, "Boutique boom"](https://www.sportsmanagement.co.uk/Sports-features/sports-management-magazine/Boutique-boom/31617)
- **[SOURCED, commentary]** Roughly half of boutique studios are not profitable (claim not sourced in the article). Its class example runs direct instructor cost at about 37% of class revenue, occupancy $40–$70 per class-hour, and net about 32%. — [Athletech News, Aug 2026](https://athletechnews.com/one-in-two-studios-isnt-profitable-its-not-a-marketing-problem-its-a-math-problem/)
- **[SOURCED] Anytime Fitness FDD:**
  - Item 19, 12 months ended Feb 28, 2025: average gross revenue **$442,686** across 1,656 centers. — [Item 19 excerpt (PDF)](https://pub-22da695f2b6542a48e234bc59bc67d23.r2.dev/item19/cmfed9a2002r01vbtbbjhqc88.pdf)
  - 2026 Item 19 summary: average **$446,814**, median **$398,982** across 1,683 centers. — [Zeereport](https://zeereport.com/reports/anytime-fitness)
  - Item 7: sources conflict. **$397,516–$973,121** ([Franzy](https://franzy.com/franchises/anytime-fitness)); **$458k–$907k** for the 2025 FDD ([Brian Beers newsletter](https://brianbeers.kit.com/posts/the-roll-up-play-hiding-in-small-town-usa)); **$539,329–$905,482** ([Aaron Hall MN directory](https://aaronhall.com/minnesota-franchise-directory/anytime-fitness/)).
  - No EBITDA is disclosed. SharpSheets *estimates* a 14–16% owner margin (editorial). — [SharpSheets](https://sharpsheets.io/blog/how-much-does-an-anytime-fitness-franchise-owner-make/)
- **[SOURCED, aggregator] The Exercise Coach FDD** (appointment-only, coached, semi-private, up to 4 clients):
  - Average gross sales **$291,424**, median **$279,023** (2025).
  - Item 7 **$259,840–$389,970**, of which equipment is $121,495–$184,205.
  - An older profile shows $240,416 average revenue and **$141/sq ft**, implying about 1,700 sq ft (my division).
  - One source says Item 19 is not disclosed, which conflicts with the figures above.

  — [SharpSheets Exercise Coach](https://sharpsheets.io/blog/the-exercise-coach-franchise-costs-profits); [Zeereport](https://zeereport.com/reports/exercise-coach); [Franzy](https://prod.franzy.com/franchises/the-exercise-coach)
- **[SOURCED]** CrossFit affiliate fee: $3,000/year plus per-trainer fees. Illustrative break-even for a 4,000 sq ft functional gym at $200 ARPM is about 130 members (vendor example). — [Verve Fitness](https://www.vervefitness.com.au/blogs/all/gym-business-plan-break-even); [CrossFit](https://crossfit.com/open-crossfit-gym)

### Inferences
- **[ESTIMATE] Revenue per sq ft:** if one pod (4 racks plus circulation, entry and restroom) uses about 800–1,200 sq ft, revenue is about **$33–$50/sq ft/yr** at 100% occupancy. That is far below The Exercise Coach's about $141/sq ft. At 3 pods sharing one restroom and entry in about 2,400–3,000 sq ft, it rises to about $40–$50/sq ft. Square footage is my assumption; replace it with the real floor plan.
- **[ESTIMATE] Rent check:**
  - At a 15% rent rule, one pod supports only about **$495/month** of occupancy cost ($5,940/yr). At 1,000 sq ft that is about $6/sq ft/yr all-in, which is almost certainly below Johnson County retail or flex rents.
  - At 3 pods, 15% supports about $1,485/month.
  - Rent will likely run **25–50%+ of revenue at one pod**, far above any healthy benchmark. This is the single most important finding for a capital-preservation investor. The "1 pod first" phase is a proof of concept, not a profitable unit, unless the space is very cheap (for example, a subleased corner of an existing facility).
- **[ESTIMATE] Break-even occupancy:** fixed costs at one pod would include rent, cleaning, utilities, software and insurance, plus imputed owner time. These likely run $1,800–$3,000/month, which implies break-even at **55–90% occupancy** before debt service and capex recovery. That leaves too little cushion. At 3 pods, with partly shared fixed costs, break-even could fall to about 40–60%. Rent and utilities are not sourced here; other research streams should supply them.
- **[ESTIMATE]** The equipment-heavy Item 7s ($120k–$185k equipment at The Exercise Coach) and $400k–$970k Anytime Fitness buildouts show what fully built-out small formats cost. A 4-rack pod's equipment should be a small fraction of that, but the build-out cost per pod should be benchmarked against revenue of only $39.6k/yr.

### Gaps
- The primary HFA EBITDA, payroll %, occupancy-cost and revenue/sq ft figures are behind a login and could not be verified.
- No primary FDD PDFs were opened. Item 7 and Item 19 figures come from aggregators and conflict across years.
- F45, Orangetheory, Club Pilates, Body20, Fit Body Boot Camp, Workout Anytime and Snap Fitness FDDs were not retrieved within the tool budget.
- No Overland Park commercial rent per sq ft data was retrieved; this is critical to the rent % check above.

## 6. Direct competitors and close analogs (reserved rack, appointment-only, unstaffed)

### Takeaway
The closest analogs are **Rack City (NYC)** and **Gym Pods (Manhattan, KS)**. Rack City is a fully automated, phone-tap, reservation-only rack gym with no front desk. Gym Pods is a private whole-gym booked in 30-minute increments, 24/7, through an app. Both price per session or credit, not as a recurring fixed slot, and none found sells a fixed weekly reserved rack subscription. Hourly private-suite rentals run about $18–$30/person-hour in smaller markets. No direct competitor was found in Johnson County.

### Cited Findings
- **[SOURCED] Rack City, NYC (E 48th St & 2nd Ave):**
  - Fully automated and reservation-based: no front desk, phone-tap entry, cameras monitored remotely 24/7.
  - 30-minute minimum booking; up to 2 people per rack. Peak hours are weekdays 5–9 PM.
  - Free cancellation at 2 hours or more ahead; a fee inside 2 hours. Automatic overtime charge after 5 minutes over.
  - Memberships: RackCity+ (10 off-peak hours/month) and Unlimited (1 h/day including peak). Memberships are capped, with pay-as-you-go always available.
  - The FAQ lists no dollar prices. A search summary reported "$10 per session" (unverified).
  - More locations are planned ("Coming 2026").

  — [Rack City FAQ](https://rackcitygym.com/faq); [Rack City](https://rackcitygym.com/)
- **[SOURCED] Gym Pods, Manhattan, KS:**
  - A private gym booked exclusively in 30-minute increments, up to 2 h/day, 24/7, through an app.
  - Membership credits; free 30-minute intro visit.
  - Equipment: squat rack, cable machine, leg press, free weights and treadmill.
  - Prices are not shown on the homepage.

  — [Gym Pods](https://www.thegympods.com/)
- **[SOURCED] Infinity Wellness, Orchard Park, NY (private gym suite):** $22/h for 1–4 hours, $20/h for 5–15 hours, $18/h for 16+ hours; buddy rate $30/h for two people. — [Infinity Wellness](https://infinitywellnesswny.com/gym-suite/)
- **[SOURCED] Tenacity Fitness, Studio City, CA:** private studio for a trainer plus 1–2 clients at $19/h. — [Tenacity Fitness](https://tenacityfit.com/gym-rental/)
- **[SOURCED]** McGill University bookable rack pods: $5/h for members and $10/h for non-members on the paid pod. — [McGill Rec Zone](https://recreation.mcgill.ca/rec-zone)
- **[SOURCED]** Peerspace KC whole-studio rentals average $117/h (fitness studio) and about $68/h (training room). A Leawood gym is also listed for hourly hire. — [Peerspace KC](https://www.peerspace.com/venues/kansas-city--mo/fitness-studio); [Peerspace Leawood](https://www.peerspace.com/spaces/leawood--ks/gym)
- **[SOURCED] Local strength-focused competitors without reservation models:**
  - Rising Strength KC (OP private strength facility)
  - Stone and Barbell Club (OP, about $60/month)
  - Overland Park CrossFit ($165 coached)
  - The Exercise Coach OP/Prairie Village (appointment-only, coached, 4-person max)

  — sources as in section 2.

### Inferences
- **[ESTIMATE]** Slot Strength's recurring weekly slot is a distinct twist: a subscription to a time and place, rather than credits. The analogs suggest the market accepts unstaffed, app-entry, reservation-only strength facilities (Rack City, Gym Pods). They also suggest penalty mechanics (late-cancel fees, overtime charges) are normal and accepted.
- **[ESTIMATE]** Per-hour analog pricing ($10–$22/person-hour) implies a Slot Strength member using 3x/week at 2 h (about 26 h/month) pays about $11.50/h. That compares well with private-suite rates. The pitch should frame value per guaranteed rack-hour, not per month.
- **[ESTIMATE]** The Exercise Coach shows an appointment-only, 4-person-max strength model can scale to about $280k–$290k per unit, but with coaching included. That is the closest "proven" economic analog and also the main local substitute.

### Gaps
- Membership prices for Rack City and Gym Pods were not visible on their pages.
- No reserved-rack or appointment-only access concept was found in the KC metro.
- No revenue or occupancy data was found for any unstaffed micro-gym or private-suite operator.

## 7. Recommended model inputs (low / mid / high)

### Takeaway
Use the conservative (low) case as the investor base for a capital-preservation family office. Show the mid case as the plan and the high case as upside. Model one pod as a proof-of-concept that is near break-even at best, with returns coming from 3 pods sharing fixed costs.

### Cited Findings
Inputs below are derived from sections 1–6. Primary anchors:
- BLS OEWS May 2025 KC wages — [BLS](https://www.bls.gov/oes/current/oes_28140.htm)
- HFA 66.4% retention — [HFA](https://www.healthandfitness.org/?p=4431)
- Gymdesk 2–3.5% monthly churn and 1 in 5 quitting within 90 days — [Gymdesk](https://gymdesk.com/blog/gym-retention-rate-benchmarks)
- Two-Brain $100–$150 / $500+ cost per client — [Two-Brain](https://twobrainbusiness.com/paid-ads-guide/)
- WordStream/LocaliQ $53 CPL — [WebTonic](https://www.webtonic.io/blog/fitness-facebook-ads-statistics)
- Marketing 2–12% (IHRSA 2023) and 12–20% (new studios) — [Gymdesk](https://gymdesk.com/blog/how-much-do-gyms-spend-on-marketing), [ClassPass](https://classpass.com/partners/blog/how-to-determine-your-studios-marketing-budget)
- Presale and ramp heuristics — [Athletech](https://athletechnews.com/the-90-day-presale-playbook/), [Verve](https://www.vervefitness.com.au/blogs/all/gym-business-plan-break-even)
- EBITDA 21–24% median — [HFA via secondary](https://www.healthandfitness.org/?p=4431)
- Rent at or below 15% of revenue — [Zenoti](https://www.zenoti.com/thecheckin/fitness/gym-profit-margins-revenue-streams)

### Inferences
All values below are **[ESTIMATE]s** calibrated to the cited benchmarks.

**Occupancy ramp, per 12-seat pod** (% of seats paid; low = conservative)

| Month | Low | Mid | High |
|---|---|---|---|
| Opening (presale) | 25% (3) | 50% (6) | 75% (9) |
| Month 3 | 42% (5) | 67% (8) | 92% (11) |
| Month 6 | 58% (7) | 83% (10) | 100% (12) |
| Month 12 | 75% (9) | 92% (11) | 100% (12, waitlist) |
| Steady state | 83% (10) | 92% (11) | 97% (about 11.6) |
| Months to 50% / 80% / ~100% | 5 / 12+ / never | 0 / 5 / about 10 (92%) | 0 / 2 / 4 |

Notes:
- Model Flex ($225) about 1 seat lower than Sunrise or Sunset in every case.
- Steady state stays below 100% because of churn-refill lag; see section 4.

**Monthly churn** (after the first 90 days)
- Low (good): **2.0%**. Mid: **3.5%**, which matches HFA's 66.4% annual retention. High: **5.5%**.
- Add first-90-day attrition of **10% / 18% / 25%** of new joiners. Gymdesk reports "nearly 1 in 5".

**CAC per new paying member** (all-in: ads, intro session, promo)
- Low **$100** / Mid **$200** / High **$450**.
- Source spread: Two-Brain $100–$150 standard, $500+ competitive. WordStream-based $118–$530.

**Marketing as % of revenue**
- Launch year (pre-open plus year 1): **10% / 15% / 20%** of potential revenue, or a fixed **$3k / $5k / $8k** launch budget per pod.
- Steady state: **3% / 6% / 10%**.
- At one pod, use the greater of % of revenue or a fixed floor of about $150–$300/month in ads plus about $100/month in software and web (Two-Brain's starting budget).

**Staffing scenario, monthly, one pod at $3,300 revenue**

| Scenario | Cleaning | Owner/manager imputed | Coach | Total | % of one-pod revenue | % of 3-pod revenue (scaled) |
|---|---|---|---|---|---|---|
| Low (owner-run, unstaffed) | $350 | $0 (shown separately) | $0 | **$350** | 11% | about 7% (cleaning about $700) |
| Mid (owner-run with imputed time, contract cleaning) | $500 | $1,000 | $0 | **$1,500** | 45% | about 20% (about $2,000 total) |
| High (part-time coach on Sunrise and Sunset) | $650 | $1,000 | $2,200 (87 h x about $25 loaded) | **$3,850** | 117%, not viable | about 39% (about $3,850 shared) |

Rates: coach wage $20–$26/h (KC median $18.54, 75th percentile $26.19). Cleaner $17.48 median plus burden. The 10–12% burden is my assumption.

**Margin sanity checks**
- Target mature EBITDA for a 3-pod site: **15% / 22% / 30%**, bracketing the HFA US median of 21.3% and the high-performer level of about 32%.
- Rent target at or below 15–20% of mature revenue. At 3 pods that means about **$1,500–$2,000/month all-in occupancy**. At 1 pod it is about $500–$650/month, which is likely unattainable without a sublease.

### Gaps
- Commercial rent, utilities and insurance for Overland Park are not in this note and drive the break-even more than any input above.
- The ramp and churn inputs for a reserved-slot, uncoached, $225–$300 product have no direct precedent. They are extrapolated from coached boutique and general gym data, and a presale or waitlist test would be the best calibration.
- The HFA EBITDA and payroll benchmarks should be verified from the full report, which requires HFA membership.
