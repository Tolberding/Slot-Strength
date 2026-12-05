#!/usr/bin/env python3
"""
Slot Strength business-model comparison: A Slot-only vs B Hourly-only vs C Hybrid.

Same site (three pods = 12 racks on ~2,800 sq ft, Overland Park KS) and the same
fixed-cost base (the cost report's three-pod "Plan" column, $5,860/month cash).

Run (from repo root or anywhere; stdlib only, Python >= 3.8):
    python3 reports/business-model-comparison/model.py
Options:
    --runs 5000            Monte Carlo runs (default 5000)
    --seed 20261204        RNG seed (default 20261204)
    --overrides FILE.json  Merge replacement assumptions (see "SWAPPING IN NEW NUMBERS")

Outputs (written next to this script):
    results.md, ramp_monthly.csv, monte_carlo_runs.csv, tornado.csv

UNITS: every $ figure is per MONTH unless a column/name says "annual", "year" or "36-month".
Prices are TAX-INCLUSIVE (Kansas admissions tax 9.35% is backed out of gross).

SWAPPING IN NEW NUMBERS
    Every input lives in ASSUMPTIONS below as {low, mid, high, tag, note}. To replace the
    hourly-demand estimates with the research agent's numbers, either edit the dict or
    write a JSON file like
        {"u_wd_peak": {"low": 0.3, "mid": 0.55, "high": 0.8,
                       "tag": "[SOURCED]", "note": "https://..."}}
    and run with --overrides that_file.json. Partial dicts are fine (e.g. only "mid").
"""

import argparse
import csv
import json
import math
import os
import random
import sys
from statistics import NormalDist

HERE = os.path.dirname(os.path.abspath(__file__))

# =====================================================================================
# ===================  ASSUMPTIONS BLOCK (edit here, or use --overrides) ===============
# =====================================================================================
# low/mid/high are numeric low/mid/high (not "bad/base/good").  mid = plan case.
# mc=True  -> sampled in Monte Carlo as triangular(low, mid, high).
# group    -> parameters in the same group share one random draw (fully correlated).
# Tags: [REPORT]  = "reports/Slot Strength cost model.md"
#       [SOURCED] = URL in note
#       [ESTIMATE]= my judgment, rationale in note


def _a(low, mid, high, tag, note, mc=True, group=None):
    return {"low": low, "mid": mid, "high": high, "tag": tag, "note": note,
            "mc": mc, "group": group}


STRIPE = "https://stripe.com/pricing (checked 2026-12-04)"

ASSUMPTIONS = {
    # ---------------- Shared site and fixed-cost base (report, 3-pod Plan column) -----
    "racks": _a(12, 12, 12, "[REPORT]", "3 pods x 4 racks", mc=False),
    "sqft": _a(2800, 2800, 2800, "[REPORT]", "3-pod site size", mc=False),
    "rent_psf": _a(9.5, 13.5, 16.0, "[REPORT]",
                   "all-in $/sqft/yr: Low $9.50, Plan $13.50; $16 = report rent-sensitivity row (site gate is <=$14)"),
    "utilities_base": _a(700, 700, 700, "[REPORT]", "Plan utilities at slot-model hours ($/mo)", mc=False),
    "cleaning_base": _a(450, 450, 450, "[REPORT]", "Plan cleaning ($/mo)", mc=False),
    "other_fixed": _a(1295, 1295, 1295, "[REPORT]",
                      "Plan: internet 90 + consumables 120 + maintenance 250 + HVAC/pest 100 + music 30 + "
                      "accounting 150 + legal 75 + access/cameras/software 280 + marketing floor 200 + payroll 0",
                      mc=False),
    "other_fixed_mult": _a(0.90, 1.00, 1.20, "[ESTIMATE]",
                           "overrun/underrun on non-rent fixed lines (report Plan is already lean)"),
    "ins_min_premium": _a(1650, 1650, 1650, "[REPORT]", "K&K minimum premium $/yr", mc=False),
    "ins_rate_per_1000": _a(14.20, 14.20, 14.20, "[REPORT]",
                            "K&K 24-hr key-card rate per $1,000 of (net) sales", mc=False),
    "ins_addons": _a(127.5, 127.5, 127.5, "[REPORT]",
                     "property/prof. liability add-ons = $265 Plan insurance - $1,650/12", mc=False),
    "sales_tax": _a(0.0935, 0.0935, 0.1135, "[REPORT]",
                    "OP combined 9.35%, special districts up to 11.35%; inside the price", mc=False),
    "owner_time_slot": _a(900, 1300, 1600, "[REPORT]", "imputed owner time, 3 pods ($/mo), toggle", mc=False),
    "owner_time_hourly": _a(1500, 1950, 2600, "[ESTIMATE]",
                            "+50% vs slot: ~250 app users, support, disputes, daily cleaning checks", mc=False),
    "owner_time_hybrid": _a(1300, 1650, 2200, "[ESTIMATE]", "between slot and hourly", mc=False),
    # Stripe
    "card_pct": _a(0.029, 0.029, 0.029, "[SOURCED]", STRIPE, mc=False),
    "card_fixed": _a(0.30, 0.30, 0.30, "[SOURCED]", STRIPE, mc=False),
    "ach_pct": _a(0.008, 0.008, 0.008, "[SOURCED]", STRIPE + " (capped $5)", mc=False),
    "ach_cap": _a(5.0, 5.0, 5.0, "[SOURCED]", STRIPE, mc=False),
    "billing_pct": _a(0.007, 0.007, 0.007, "[SOURCED]", STRIPE + " Billing, recurring only", mc=False),
    "invoicing_pct": _a(0.004, 0.004, 0.004, "[SOURCED]", STRIPE + " Invoicing Starter", mc=False),
    "dispute_fee": _a(15.0, 15.0, 15.0, "[SOURCED]", STRIPE + " $15 per dispute", mc=False),
    # Startup capital (report tranches)
    "capex_T0": _a(7500, 7500, 7500, "[REPORT]", "T0 validate", mc=False),
    "capex_T1": _a(111700, 111700, 111700, "[REPORT]", "T1 site, pods 1-2", mc=False),
    "capex_T2": _a(20300, 20300, 20300, "[REPORT]", "T2 pod 3 (all models need 12 racks)", mc=False),
    "reserve": _a(35000, 35000, 35000, "[REPORT]", "T1 operating reserve", mc=False),
    "contingency": _a(11200, 11200, 11200, "[REPORT]", "T1 contingency", mc=False),

    # ---------------- A. Slot-only -------------------------------------------------
    "slot_price_sunrise": _a(300, 300, 300, "[REPORT]", "6-8 AM weekday, $/mo", mc=False),
    "slot_price_flex": _a(225, 225, 225, "[REPORT]", "10 AM-3 PM weekday, $/mo", mc=False),
    "slot_price_sunset": _a(300, 300, 300, "[REPORT]", "5-7 PM weekday, $/mo", mc=False),
    "slot_seats_per_tier": _a(12, 12, 12, "[REPORT]", "12 racks per window", mc=False),
    "slot_occupancy": _a(0.58, 0.92, 1.00, "[REPORT]",
                         "steady occupancy: Severe 58%, Plan 92%, full", group="member_demand"),
    "slot_card_share": _a(0.0, 0.5, 1.0, "[REPORT]", "share of members on card vs ACH"),
    "member_churn": _a(0.02, 0.035, 0.055, "[REPORT]", "monthly churn (HFA/Gymdesk)"),
    "member_cac": _a(100, 200, 450, "[REPORT]", "acquisition cost per member (Two-Brain)"),
    "slot_open_members": _a(12, 18, 24, "[REPORT]",
                            "members at opening: Downside 12, Plan 18 (presale gate); 24 = estimate",
                            group="member_demand"),
    "slot_ramp_months": _a(12, 18, 24, "[REPORT]",
                           "months to steady state (report Plan path: 18 -> 30 at m12 -> 33 by ~m18)"),
    "slot_open_hours_month": _a(282, 282, 282, "[ESTIMATE]",
                                "building conditioned ~6 AM-7 PM weekdays: 13 h x 21.74 days", mc=False),

    # ---------------- B. Hourly-only: pricing ----------------------------------------
    "open_hour": _a(5, 5, 5, "[ESTIMATE]", "opens 5 AM (task default)", mc=False),
    "close_hour": _a(22, 22, 22, "[ESTIMATE]", "closes 10 PM (task default)", mc=False),
    "price_peak": _a(12, 16, 20, "[ESTIMATE]",
                     "single rack $/h, tax-incl. Anchors: Rack City NYC PAYG $10/30 min "
                     "(https://rackcitygym.com/pricing); Gym Pods Manhattan KS whole private pod "
                     "$15/30 min peak (https://www.thegympods.com/memberships)", mc=False),
    "price_shoulder": _a(9, 12, 15, "[ESTIMATE]", "single rack $/h (same anchors)", mc=False),
    "price_offpeak": _a(6, 8, 10, "[ESTIMATE]", "single rack $/h; also used for night hours", mc=False),
    "hourly_price_mult": _a(0.8, 1.0, 1.2, "[ESTIMATE]", "scenario lever on all hourly prices", mc=False),
    # ---------------- B. Hourly-only: demand (CRITICAL, all estimates) ----------------
    # Unconstrained demand as a fraction of 12 racks, averaged over the tier's hours,
    # at steady state.  Served utilization is capped by capacity (see max_fill).
    "u_wd_peak": _a(0.15, 0.50, 0.85, "[ESTIMATE]",
                    "weekday 6-8 AM & 4-7 PM. No local data; 0.50 ~ 6 of 12 racks booked. Low tail set at 30% of mid (wider than slot's 63%) because hourly has no presale gate or local precedent", group="hourly_demand"),
    "u_wd_shoulder": _a(0.05, 0.20, 0.35, "[ESTIMATE]", "weekday 5, 8, 11-1, 3, 7-9 PM", group="hourly_demand"),
    "u_wd_offpeak": _a(0.01, 0.06, 0.12, "[ESTIMATE]", "weekday 9-11 AM, 1-3 PM, 9-10 PM", group="hourly_demand"),
    "u_wd_night": _a(0.00, 0.02, 0.04, "[ESTIMATE]", "only used if open hours extend past 10 PM/before 5 AM",
                     group="hourly_demand"),
    "u_we_peak": _a(0.12, 0.40, 0.70, "[ESTIMATE]", "weekend 8 AM-noon", group="hourly_demand"),
    "u_we_shoulder": _a(0.04, 0.15, 0.28, "[ESTIMATE]", "weekend 7 AM, noon-5 PM", group="hourly_demand"),
    "u_we_offpeak": _a(0.01, 0.04, 0.08, "[ESTIMATE]", "weekend 5-7 AM, 5-10 PM", group="hourly_demand"),
    "u_we_night": _a(0.00, 0.01, 0.03, "[ESTIMATE]", "see u_wd_night", group="hourly_demand"),
    "hourly_demand_mult": _a(1.0, 1.0, 1.0, "[ESTIMATE]", "global demand scaler (threshold lever)", mc=False),
    "max_fill": _a(0.85, 0.92, 0.97, "[ESTIMATE]",
                   "max sellable share of racks in an hour (30-min grid gaps, whole-pod blocking)"),
    "peak_spill": _a(0.15, 0.30, 0.50, "[ESTIMATE]",
                     "share of turned-away peak demand that rebooks into shoulder hours"),
    "pod_share": _a(0.05, 0.10, 0.20, "[ESTIMATE]", "share of booked rack-hours sold as whole-pod rentals"),
    "pod_price_mult": _a(2.8, 3.0, 3.4, "[ESTIMATE]", "pod-hour price = mult x single-rack price"),
    "pod_booking_hours": _a(1.5, 1.5, 1.5, "[ESTIMATE]", "hours per pod booking", mc=False),
    "pod_bookings_per_group": _a(3, 3, 3, "[ESTIMATE]", "pod bookings per group per month", mc=False),
    "trainer_share": _a(0.05, 0.12, 0.20, "[ESTIMATE]", "share of booked rack-hours from independent trainers"),
    "trainer_price_mult": _a(1.0, 1.25, 1.5, "[ESTIMATE]", "commercial-use premium on rack price"),
    "trainer_hours": _a(25, 40, 60, "[ESTIMATE]", "rack-hours per trainer per month (monthly ACH invoice)"),
    "trainer_churn": _a(0.03, 0.05, 0.08, "[ESTIMATE]", "monthly"),
    "trainer_cac": _a(75, 150, 300, "[ESTIMATE]", "per trainer"),
    "avg_booking_hours": _a(1.0, 1.25, 1.5, "[ESTIMATE]", "single-rack booking length (h)"),
    "bookings_per_user": _a(3, 5, 8, "[ESTIMATE]", "bookings per active user per month (CRITICAL)"),
    "user_churn": _a(0.07, 0.12, 0.20, "[ESTIMATE]",
                     "monthly churn of active app users; pay-per-use churns faster than members (3.5%)"),
    "user_cac": _a(25, 50, 100, "[ESTIMATE]",
                   "per new app user; below member CAC ($100-200) because no commitment is sold"),
    "pack_share": _a(0.20, 0.40, 0.60, "[ESTIMATE]", "share of single-rack spend via credit packs"),
    "pack_discount": _a(0.05, 0.10, 0.15, "[ESTIMATE]", "pack discount vs list"),
    "breakage": _a(0.03, 0.08, 0.15, "[ESTIMATE]", "share of pack credits never redeemed (CRITICAL)"),
    "pack_size": _a(80, 120, 200, "[ESTIMATE]", "$ per pack purchase (one card txn)"),
    "no_show": _a(0.04, 0.08, 0.15, "[ESTIMATE]", "share of prepaid bookings not attended (CRITICAL)"),
    "ns_keep": _a(1.0, 1.0, 1.0, "[ESTIMATE]", "policy: prepaid no-show forfeits 100%", mc=False),
    "late_cancel": _a(0.04, 0.07, 0.12, "[ESTIMATE]",
                      "share cancelled inside cutoff (Rack City charges inside 2 h: rackcitygym.com/faq)"),
    "lc_keep": _a(0.25, 0.50, 1.00, "[ESTIMATE]", "policy: share of price retained on late cancel"),
    "waitlist_capture": _a(0.30, 0.50, 0.70, "[ESTIMATE]", "share of turned-away demand that joins waitlist"),
    "resale_success": _a(0.40, 0.60, 0.85, "[ESTIMATE]", "share of freed waitlisted racks resold"),
    "overstay_rate": _a(0.01, 0.03, 0.06, "[ESTIMATE]", "share of attended single bookings that overstay"),
    "overstay_fee": _a(10, 10, 10, "[ESTIMATE]", "$ per overstay", mc=False),
    "overstay_collect": _a(0.5, 0.7, 0.9, "[ESTIMATE]", "share of overstay fees collected"),
    "dispute_rate": _a(0.001, 0.003, 0.006, "[ESTIMATE]", "disputes per card transaction"),
    "dispute_loss_share": _a(0.3, 0.5, 0.8, "[ESTIMATE]", "share of disputed amount lost"),
    # ---------------- B. Hourly-only: costs --------------------------------------------
    "clean_per_visit": _a(0.40, 0.60, 1.00, "[ESTIMATE]", "wipes, chalk, towels per visit"),
    "wear_per_rack_hour": _a(0.15, 0.25, 0.40, "[ESTIMATE]", "extra equipment wear per attended rack-hour"),
    "cleaning_uplift_hourly": _a(300, 450, 700, "[ESTIMATE]",
                                 "daily, 7-day cleaning vs report's ~3x/week ($/mo, roughly doubles $450)"),
    "util_variable_share": _a(0.30, 0.45, 0.60, "[ESTIMATE]",
                              "share of utilities that scale with open hours (HVAC/lighting)"),
    "ins_surcharge_hourly": _a(0.0, 0.20, 0.50, "[ESTIMATE]",
                               "uplift on GL premium for unattended 17 h x 7 d (report: carriers may exclude)"),
    "saas_monthly": _a(100, 250, 500, "[ESTIMATE]", "white-label booking/payments SaaS $/mo"),
    "saas_setup": _a(0, 1500, 5000, "[ESTIMATE]", "SaaS setup + Kisi integration (capex)"),
    "custom_app_capex": _a(30000, 60000, 120000, "[ESTIMATE]", "custom app build (only if APP_MODE=custom)"),
    "custom_app_monthly": _a(300, 600, 1000, "[ESTIMATE]", "hosting + maintenance for custom app"),
    "hourly_extra_launch": _a(0, 3000, 8000, "[ESTIMATE]", "extra launch marketing: no presale commitments"),
    "hourly_open_frac": _a(0.15, 0.25, 0.40, "[ESTIMATE]", "demand at opening as share of steady state"),
    "hourly_ramp_months": _a(15, 24, 33, "[ESTIMATE]", "months to steady state (word of mouth, no presale)"),

    # ---------------- C. Hybrid ------------------------------------------------------------
    "hyb_reserved_lanes": _a(16, 16, 16, "[ESTIMATE]",
                             "policy: lanes (rack x window) reserved for members out of 24 prime lanes "
                             "(12 racks x Sunrise 6-8 / Sunset 5-7 weekdays)", mc=False),
    "hyb_price_5day": _a(300, 300, 300, "[REPORT]", "5-day prime plan = report Sunrise/Sunset price", mc=False),
    "hyb_price_3day": _a(190, 210, 230, "[ESTIMATE]", "3-day prime plan $/mo"),
    "hyb_price_2day": _a(130, 150, 170, "[ESTIMATE]", "2-day prime plan $/mo (shares rack with a 3-day)"),
    "hyb_pair_share": _a(0.25, 0.50, 0.75, "[ESTIMATE]", "share of filled lanes sold as a 2-day + 3-day pair"),
    "hyb_member_fill": _a(0.60, 0.92, 1.00, "[ESTIMATE]",
                          "fill of reserved lanes; mid mirrors slot Plan 92%", group="member_demand"),
    "hyb_cannibalization": _a(0.25, 0.50, 0.75, "[ESTIMATE]",
                              "hourly prime demand lost per member rack-hour (same people)"),
}

# Non-numeric structure (also editable)
SETTINGS = {
    "APP_MODE": "saas",          # "saas" (white-label) or "custom" (build capex)
    "CAC_ON_GROWTH": True,       # charge CAC on net new users/members after opening month
    "RHO_MEMBER_HOURLY": 0.5,    # [ESTIMATE] correlation of membership demand and hourly demand draws
    "WD_DAYS": 365.25 / 12 * 5 / 7,   # 21.74 weekdays per month
    "WE_DAYS": 365.25 / 12 * 2 / 7,   # 8.70 weekend days per month
    "HYB_PRIME_HOURS": [6, 7, 17, 18],  # Sunrise 6-8 AM, Sunset 5-7 PM
    "SLOT_RAMP_M12_FRACTION": (30 - 18) / (0.92 * 36 - 18),  # [REPORT] 18 -> 30 at m12 -> 33.12
    "HORIZON": 36,
}

# Hour -> tier maps and within-tier demand shape (normalized to mean 1 inside each tier).
TIERS = {
    "wd": {"peak": [6, 7, 16, 17, 18], "shoulder": [5, 8, 11, 12, 15, 19, 20],
           "offpeak": [9, 10, 13, 14, 21]},
    "we": {"peak": [8, 9, 10, 11], "shoulder": [7, 12, 13, 14, 15, 16],
           "offpeak": [5, 6, 17, 18, 19, 20, 21]},
}
SHAPE = {  # [ESTIMATE] relative demand by hour; unlisted hours = 1.0
    "wd": {5: 0.9, 6: 1.15, 7: 1.0, 8: 0.9, 11: 0.9, 12: 1.2, 15: 0.8, 16: 0.75, 17: 1.2, 18: 1.0,
           19: 1.2, 20: 0.9, 9: 1.1, 10: 0.9, 13: 1.0, 14: 0.8, 21: 1.2},
    "we": {8: 0.9, 9: 1.15, 10: 1.1, 11: 0.85, 7: 0.9, 12: 1.2, 13: 1.0, 14: 0.9, 15: 0.9, 16: 1.1,
           5: 0.5, 6: 0.8, 17: 1.3, 18: 1.2, 19: 1.1, 20: 0.9, 21: 0.6},
}
# =====================================================================================
# ========================== END OF ASSUMPTIONS BLOCK ================================
# =====================================================================================


def tier_of(dt, h):
    for t, hrs in TIERS[dt].items():
        if h in hrs:
            return t
    return "night"


_SHAPE_CACHE = {}


def norm_shape(open_h, close_h):
    """Within-tier shape multipliers over the open window, normalized to mean 1."""
    key = (open_h, close_h)
    if key in _SHAPE_CACHE:
        return _SHAPE_CACHE[key]
    out = {}
    for dt in ("wd", "we"):
        hours = list(range(open_h, close_h))
        groups = {}
        for h in hours:
            groups.setdefault(tier_of(dt, h), []).append(h)
        d = {}
        for t, hs in groups.items():
            raw = [SHAPE[dt].get(h, 1.0) for h in hs]
            m = sum(raw) / len(raw)
            for h, r in zip(hs, raw):
                d[h] = (t, r / m)
        out[dt] = d
    _SHAPE_CACHE[key] = out
    return out


def mid_params(assump):
    return {k: v["mid"] for k, v in assump.items()}


# ------------------------------------------------------------------------------------
# Fixed costs (shared base; hourly/hybrid add longer-hours deltas)
# ------------------------------------------------------------------------------------
def fixed_costs(p, model, annual_net_sales):
    m = p["other_fixed_mult"]
    rent = p["sqft"] * p["rent_psf"] / 12.0
    other = p["other_fixed"] * m
    if model == "A":
        util = p["utilities_base"] * m
        clean = p["cleaning_base"] * m
        software = 0.0
        surcharge = 0.0
    else:
        hours = (p["close_hour"] - p["open_hour"]) * 365.25 / 12
        vs = p["util_variable_share"]
        util = p["utilities_base"] * m * (1 - vs + vs * hours / p["slot_open_hours_month"])
        clean = p["cleaning_base"] * m + p["cleaning_uplift_hourly"]
        software = p["saas_monthly"] if SETTINGS["APP_MODE"] == "saas" else p["custom_app_monthly"]
        surcharge = p["ins_surcharge_hourly"]
    gl = max(p["ins_min_premium"], p["ins_rate_per_1000"] * annual_net_sales / 1000.0) / 12.0
    ins = p["ins_addons"] + gl * (1 + surcharge)
    lines = {"rent": rent, "utilities": util, "cleaning_fixed": clean, "insurance": ins,
             "booking_software": software, "other_fixed": other}
    lines["total"] = sum(lines.values())
    return lines


def capex(p, model):
    base = p["capex_T0"] + p["capex_T1"] + p["capex_T2"]
    extra = 0.0
    if model in ("B", "C"):
        extra += p["saas_setup"] if SETTINGS["APP_MODE"] == "saas" else p["custom_app_capex"]
        extra += p["hourly_extra_launch"] * (1.0 if model == "B" else 0.5)
    deployed = base + extra
    return {"deployed": deployed, "funding": deployed + p["reserve"] + p["contingency"], "app_extra": extra}


# ------------------------------------------------------------------------------------
# Membership revenue helpers (A and the member half of C)
# ------------------------------------------------------------------------------------
def member_payment_fee(p, price):
    cs = p["slot_card_share"]
    card = p["card_pct"] * price + p["card_fixed"]
    ach = min(p["ach_pct"] * price, p["ach_cap"])
    return cs * card + (1 - cs) * ach + p["billing_pct"] * price


def slot_pnl(p, seats, uw=False, new_members=0.0):
    prices = [p["slot_price_sunrise"], p["slot_price_flex"], p["slot_price_sunset"]]
    avg = sum(prices) / 3.0  # equal seats per tier, occupancy applied uniformly (report method)
    gross = seats * avg
    t = p["sales_tax"]
    tax = gross * t / (1 + t)
    pay = seats * member_payment_fee(p, avg)
    acq = seats * p["member_churn"] * p["member_cac"] + new_members * p["member_cac"]
    fx = fixed_costs(p, "A", (gross - tax) * 12)
    var = acq
    cf = gross - tax - pay - var - fx["total"]
    owner = p["owner_time_slot"]
    return {"gross_core": gross, "gross_fee": 0.0, "gross": gross, "sales_tax": tax, "payment_fees": pay,
            "disputes": 0.0, "acquisition": acq, "clean_wear": 0.0, "variable_total": var,
            "fixed": fx, "fixed_total": fx["total"], "cf": cf, "owner": owner, "cf_after_owner": cf - owner,
            "members": seats, "users": 0.0, "booked_rh": 0.0, "fee_lines": {}}


# ------------------------------------------------------------------------------------
# Hourly engine: hour x day-type grid with capacity cap, peak spill and waitlist resale
# ------------------------------------------------------------------------------------
def hourly_cells(p, g, reserved=None, cannib=0.0):
    """Return monthly aggregates of booked rack-hours and list value.
    g = ramp demand factor (1.0 = steady state). reserved = {hour: racks held by members (weekday)}."""
    racks = p["racks"]
    mf = p["max_fill"]
    pm = p["hourly_price_mult"]
    price = {"peak": p["price_peak"] * pm, "shoulder": p["price_shoulder"] * pm,
             "offpeak": p["price_offpeak"] * pm, "night": p["price_offpeak"] * pm}
    shapes = norm_shape(int(p["open_hour"]), int(p["close_hour"]))
    lc = p["late_cancel"]
    agg = {"LV": 0.0, "booked_rh": 0.0, "resold_rh": 0.0, "resold_LV": 0.0, "cap_rh": 0.0,
           "lost_rh": 0.0, "spill_rh": 0.0, "demand_rh": 0.0, "max_cell_util": 0.0,
           "tier_rh": {"peak": 0.0, "shoulder": 0.0, "offpeak": 0.0, "night": 0.0},
           "tier_cap": {"peak": 0.0, "shoulder": 0.0, "offpeak": 0.0, "night": 0.0},
           "member_rh": 0.0}
    dm = p["hourly_demand_mult"] * g
    for dt, days in (("wd", SETTINGS["WD_DAYS"]), ("we", SETTINGS["WE_DAYS"])):
        cells = []
        for h, (tier, sh) in shapes[dt].items():
            res_h = reserved.get(h, 0.0) if (reserved and dt == "wd") else 0.0
            D = p["u_%s_%s" % (dt, tier)] * sh * dm * racks - cannib * res_h
            D = D if D > 0 else 0.0
            C = (racks - res_h) * mf
            S = D if D < C else C
            cells.append([h, tier, D, C, S, D - S, res_h])
        # Peak excess partly spills into shoulder hours with free capacity; rest is lost.
        peak_excess = sum(c[5] for c in cells if c[1] == "peak")
        moved = 0.0
        if peak_excess > 0:
            rem = sum(c[3] - c[4] for c in cells if c[1] == "shoulder")
            moved = min(peak_excess * p["peak_spill"], rem)
            if moved > 0:
                for c in cells:
                    if c[1] == "shoulder":
                        c[4] += moved * (c[3] - c[4]) / rem
        keep_frac = 1 - moved / peak_excess if peak_excess > 0 else 1.0
        for h, tier, D, C, S, ex, res_h in cells:
            residual = ex * keep_frac if tier == "peak" else ex
            waitlist = residual * p["waitlist_capture"]
            resold = min(lc * S, waitlist) * p["resale_success"]
            agg["LV"] += S * days * price[tier]
            agg["resold_LV"] += resold * days * price[tier]
            agg["booked_rh"] += S * days
            agg["resold_rh"] += resold * days
            agg["lost_rh"] += residual * days
            agg["demand_rh"] += D * days
            agg["cap_rh"] += racks * days
            agg["tier_rh"][tier] += S * days
            agg["tier_cap"][tier] += racks * days
            agg["member_rh"] += res_h * days
            u = (S + res_h) / racks  # rack-hours in use (booked incl. members) per available rack-hour
            if u > agg["max_cell_util"]:
                agg["max_cell_util"] = u
        agg["spill_rh"] += moved * days
    return agg


def hourly_revenue(p, agg, uw=False):
    """Turn booked rack-hours into revenue/fee/fee-cost/variable lines (monthly)."""
    pod, tr = p["pod_share"], p["trainer_share"]
    single = 1 - pod - tr
    disc, ps = p["pack_discount"], p["pack_share"]
    mix = single * (1 - ps * disc) + pod * p["pod_price_mult"] / 4.0 + tr * p["trainer_price_mult"]
    ns, lc = p["no_show"], p["late_cancel"]
    att = 1 - ns - lc
    LV, B, R = agg["LV"], agg["booked_rh"], agg["resold_rh"]
    EV = LV * mix
    core = EV * att + agg["resold_LV"] * mix
    fee_ns = 0.0 if uw else EV * ns * p["ns_keep"]
    fee_lc = 0.0 if uw else EV * lc * p["lc_keep"]
    pack_redeemed = (LV + agg["resold_LV"]) * single * ps * (1 - disc)
    b = p["breakage"]
    breakage = 0.0 if uw else pack_redeemed * b / (1 - b)
    single_bookings = (B + R) * single / p["avg_booking_hours"]
    attended_single = (B * att + R) * single / p["avg_booking_hours"]
    ov_n = 0.0 if uw else attended_single * p["overstay_rate"] * p["overstay_collect"]
    overstay = ov_n * p["overstay_fee"]
    pod_bookings = (B + R) * pod / (4 * p["pod_booking_hours"])
    trainers = (B + R) * tr / p["trainer_hours"]
    gross_fee = fee_ns + fee_lc + breakage + overstay
    gross = core + gross_fee
    # payments: trainers pay by ACH invoice; everything else by card
    tr_vol = (core + fee_ns + fee_lc) * (tr * p["trainer_price_mult"] / mix) if mix > 0 else 0.0
    inv = tr_vol / trainers if trainers > 0 else 0.0
    ach_fee = trainers * (min(p["ach_pct"] * inv, p["ach_cap"]) + p["invoicing_pct"] * inv)
    card_vol = gross - tr_vol
    pack_purchases = (pack_redeemed + breakage) / p["pack_size"]
    card_txns = single_bookings * (1 - ps) + pack_purchases + pod_bookings + ov_n
    card_fee = p["card_pct"] * card_vol + p["card_fixed"] * card_txns
    avg_txn = card_vol / card_txns if card_txns > 0 else 0.0
    disputes = p["dispute_rate"] * card_txns * (p["dispute_fee"] + avg_txn * p["dispute_loss_share"])
    users = single_bookings / p["bookings_per_user"] + pod_bookings / p["pod_bookings_per_group"]
    acq = users * p["user_churn"] * p["user_cac"] + trainers * p["trainer_churn"] * p["trainer_cac"]
    attended_rh = B * att + R
    visits = attended_single + pod_bookings * att + attended_rh * tr
    clean_wear = visits * p["clean_per_visit"] + attended_rh * p["wear_per_rack_hour"]
    return {"gross_core": core, "gross_fee": gross_fee, "gross": gross,
            "fee_lines": {"no_show_retained": fee_ns, "late_cancel_retained": fee_lc,
                          "pack_breakage": breakage, "overstay_fees": overstay},
            "payment_fees": card_fee + ach_fee, "disputes": disputes, "acquisition_churn": acq,
            "clean_wear": clean_wear, "users": users, "trainers": trainers,
            "single_bookings": single_bookings, "pod_bookings": pod_bookings, "card_txns": card_txns,
            "user_cac": p["user_cac"], "trainer_cac": p["trainer_cac"]}


def hourly_pnl(p, agg, uw=False, new_users=0.0, new_trainers=0.0):
    r = hourly_revenue(p, agg, uw)
    t = p["sales_tax"]
    tax = r["gross"] * t / (1 + t)
    acq = r["acquisition_churn"] + new_users * p["user_cac"] + new_trainers * p["trainer_cac"]
    var = r["disputes"] + acq + r["clean_wear"]
    fx = fixed_costs(p, "B", (r["gross"] - tax) * 12)
    cf = r["gross"] - tax - r["payment_fees"] - var - fx["total"]
    owner = p["owner_time_hourly"]
    out = dict(r)
    out.update({"sales_tax": tax, "acquisition": acq, "variable_total": var, "fixed": fx,
                "fixed_total": fx["total"], "cf": cf, "owner": owner, "cf_after_owner": cf - owner,
                "members": 0.0, "booked_rh": agg["booked_rh"] + agg["resold_rh"], "agg": agg})
    return out


# ------------------------------------------------------------------------------------
# Hybrid: reserved prime-time members + hourly for everything else
# ------------------------------------------------------------------------------------
def hybrid_members(p, member_factor):
    lanes = p["hyb_reserved_lanes"]
    filled = lanes * p["hyb_member_fill"] * member_factor
    pair = p["hyb_pair_share"]
    members = filled * (1 + pair)
    rev = filled * ((1 - pair) * p["hyb_price_5day"] + pair * (p["hyb_price_3day"] + p["hyb_price_2day"]))
    n5, n3, n2 = filled * (1 - pair), filled * pair, filled * pair
    pay = (n5 * member_payment_fee(p, p["hyb_price_5day"]) + n3 * member_payment_fee(p, p["hyb_price_3day"])
           + n2 * member_payment_fee(p, p["hyb_price_2day"]))
    prime = SETTINGS["HYB_PRIME_HOURS"]
    reserved = {h: filled / 2.0 for h in prime}  # lanes split evenly across the two 2-h windows
    return {"filled_lanes": filled, "members": members, "rev": rev, "pay": pay, "reserved": reserved}


def hybrid_pnl(p, mem, agg, uw=False, new_users=0.0, new_trainers=0.0, new_members=0.0):
    r = hourly_revenue(p, agg, uw)
    gross_core = r["gross_core"] + mem["rev"]
    gross = gross_core + r["gross_fee"]
    t = p["sales_tax"]
    tax = gross * t / (1 + t)
    pay = r["payment_fees"] + mem["pay"]
    acq = (r["acquisition_churn"] + new_users * p["user_cac"] + new_trainers * p["trainer_cac"]
           + mem["members"] * p["member_churn"] * p["member_cac"] + new_members * p["member_cac"])
    var = r["disputes"] + acq + r["clean_wear"]
    fx = fixed_costs(p, "C", (gross - tax) * 12)
    cf = gross - tax - pay - var - fx["total"]
    owner = p["owner_time_hybrid"]
    out = dict(r)
    out.update({"gross_core": gross_core, "gross": gross, "sales_tax": tax, "payment_fees": pay,
                "acquisition": acq, "variable_total": var, "fixed": fx, "fixed_total": fx["total"],
                "cf": cf, "owner": owner, "cf_after_owner": cf - owner, "members": mem["members"],
                "member_rev": mem["rev"], "booked_rh": agg["booked_rh"] + agg["resold_rh"], "agg": agg})
    return out


# ------------------------------------------------------------------------------------
# Steady state
# ------------------------------------------------------------------------------------
def steady(p, model, uw=False):
    if model == "A":
        seats = p["slot_occupancy"] * 3 * p["slot_seats_per_tier"]
        return slot_pnl(p, seats, uw)
    if model == "B":
        return hourly_pnl(p, hourly_cells(p, 1.0), uw)
    mem = hybrid_members(p, 1.0)
    agg = hourly_cells(p, 1.0, mem["reserved"], p["hyb_cannibalization"])
    return hybrid_pnl(p, mem, agg, uw)


# ------------------------------------------------------------------------------------
# 36-month ramp
# ------------------------------------------------------------------------------------
def ramp_shape(m, months):
    """Report-derived shape: 79.4% of the way at 2/3 of ramp (m12 of 18), 100% at ramp end."""
    k = m / float(months)
    f12 = SETTINGS["SLOT_RAMP_M12_FRACTION"]
    if k <= 2.0 / 3.0:
        return f12 * k / (2.0 / 3.0)
    return min(1.0, f12 + (1 - f12) * (k - 2.0 / 3.0) / (1.0 / 3.0))


def ramp(p, model, uw=False, cac_on_growth=None, keep_months=False):
    if cac_on_growth is None:
        cac_on_growth = SETTINGS["CAC_ON_GROWTH"]
    H = SETTINGS["HORIZON"]
    steady_seats = p["slot_occupancy"] * 3 * p["slot_seats_per_tier"]
    open_frac_m = min(1.0, p["slot_open_members"] / max(steady_seats, 1e-9))
    months, cfs = [], []
    prev = None
    cache = {}
    for m in range(1, H + 1):
        if model == "A":
            seats = p["slot_open_members"] + (steady_seats - p["slot_open_members"]) * ramp_shape(m, p["slot_ramp_months"])
            seats = min(seats, steady_seats) if steady_seats >= p["slot_open_members"] else seats
            new = max(0.0, seats - prev) if (prev is not None and cac_on_growth) else 0.0
            r = slot_pnl(p, seats, uw, new_members=new)
            prev = seats
        else:
            g = p["hourly_open_frac"] + (1 - p["hourly_open_frac"]) * ramp_shape(m, p["hourly_ramp_months"])
            if model == "B":
                key = round(g, 6)
                agg = cache.get(key)
                if agg is None:
                    agg = hourly_cells(p, g)
                    cache[key] = agg
                rv = hourly_revenue(p, agg, uw)
                cur = (rv["users"], rv["trainers"], 0.0)
            else:
                mf = open_frac_m + (1 - open_frac_m) * ramp_shape(m, p["slot_ramp_months"])
                key = (round(g, 6), round(mf, 6))
                hit = cache.get(key)
                if hit is None:
                    mem = hybrid_members(p, mf)
                    agg = hourly_cells(p, g, mem["reserved"], p["hyb_cannibalization"])
                    hit = (mem, agg)
                    cache[key] = hit
                mem, agg = hit
                rv = hourly_revenue(p, agg, uw)
                cur = (rv["users"], rv["trainers"], mem["members"])
            if prev is not None and cac_on_growth:
                nu, nt, nm = (max(0.0, cur[i] - prev[i]) for i in range(3))
            else:
                nu = nt = nm = 0.0
            if model == "B":
                r = hourly_pnl(p, agg, uw, nu, nt)
            else:
                r = hybrid_pnl(p, mem, agg, uw, nu, nt, nm)
            prev = cur
        cfs.append(r["cf"])
        if keep_months:
            months.append(r)
    cap = capex(p, model)
    cum, low, first_pos = 0.0, 0.0, None
    cums = []
    for i, c in enumerate(cfs):
        cum += c
        cums.append(cum)
        low = min(low, cum)
        if first_pos is None and c > 0:
            first_pos = i + 1
    payback = None
    for i, c in enumerate(cums):
        if c >= cap["deployed"]:
            payback = i + 1
            break
    if payback is None:
        payback = H + (cap["deployed"] - cums[-1]) / cfs[-1] if cfs[-1] > 0 else float("inf")
    return {"cf": cfs, "cum": cums, "op_low": low, "cash_low": -cap["deployed"] + low,
            "first_pos": first_pos, "payback_months": payback, "y1": sum(cfs[0:12]),
            "y2": sum(cfs[12:24]), "y3": sum(cfs[24:36]), "cum36_net": cums[-1] - cap["deployed"],
            "capex": cap, "months": months}


# ------------------------------------------------------------------------------------
# Break-even
# ------------------------------------------------------------------------------------
def bisect(f, lo, hi, it=80):
    flo, fhi = f(lo), f(hi)
    if flo == 0:
        return lo
    if (flo > 0) == (fhi > 0):
        return None
    for _ in range(it):
        mid = 0.5 * (lo + hi)
        fm = f(mid)
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
    return 0.5 * (lo + hi)


def breakeven(p, model, uw=False, owner=False):
    key = "cf_after_owner" if owner else "cf"
    if model == "A":
        def f(s):
            return slot_pnl(p, s, uw)[key]
        s = bisect(f, 0.0, 200.0)
        return {"seats": s, "pct": s / (3 * p["slot_seats_per_tier"])}
    if model == "B":
        def f(x):
            q = dict(p, hourly_demand_mult=x)
            return steady(q, "B", uw)[key]
        x = bisect(f, 0.0, 10.0)
        if x is None:
            return {"mult": None, "util": None}
        q = dict(p, hourly_demand_mult=x)
        agg = hourly_cells(q, 1.0)
        return {"mult": x, "util": agg["booked_rh"] / agg["cap_rh"], "rh": agg["booked_rh"],
                "users": hourly_revenue(q, agg, uw)["users"]}
    # Hybrid: (a) hourly utilization needed with members at plan; (b) member fill with hourly at plan
    def fa(x):
        return steady(dict(p, hourly_demand_mult=x), "C", uw)[key]
    xa = bisect(fa, 0.0, 10.0)
    out = {"mult": xa, "util": None}
    if xa is not None:
        q = dict(p, hourly_demand_mult=xa)
        mem = hybrid_members(q, 1.0)
        agg = hourly_cells(q, 1.0, mem["reserved"], q["hyb_cannibalization"])
        out["util"] = agg["booked_rh"] / agg["cap_rh"]
    elif fa(0.0) > 0:
        out["util"] = 0.0

    def fb(x):
        return steady(dict(p, hyb_member_fill=x), "C", uw)[key]
    out["member_fill"] = bisect(fb, 0.0, 1.0)
    if out["member_fill"] is None and fb(0.0) > 0:
        out["member_fill"] = 0.0
    return out


# ------------------------------------------------------------------------------------
# Monte Carlo
# ------------------------------------------------------------------------------------
def tri_inv(u, a, c, b):
    if b <= a:
        return a
    fc = (c - a) / (b - a)
    if u < fc:
        return a + math.sqrt(u * (b - a) * (c - a))
    return b - math.sqrt((1 - u) * (b - a) * (b - c))


def sample(assump, rng):
    nd = NormalDist()
    rho = SETTINGS["RHO_MEMBER_HOURLY"]
    zm = rng.gauss(0, 1)
    zh = rho * zm + math.sqrt(1 - rho * rho) * rng.gauss(0, 1)
    gu = {"member_demand": nd.cdf(zm), "hourly_demand": nd.cdf(zh)}
    p = {}
    for k, v in assump.items():
        if v["mc"] and v["high"] > v["low"]:
            u = gu[v["group"]] if v["group"] in gu else rng.random()
            p[k] = tri_inv(u, v["low"], v["mid"], v["high"])
        else:
            p[k] = v["mid"]
    return p


def pct(xs, q):
    s = sorted(xs)
    i = q * (len(s) - 1)
    lo = int(math.floor(i))
    hi = min(lo + 1, len(s) - 1)
    return s[lo] + (s[hi] - s[lo]) * (i - lo)


def monte_carlo(assump, runs, seed):
    rng = random.Random(seed)
    rows = []
    max_util = 0.0
    for i in range(runs):
        p = sample(assump, rng)
        row = {"run": i}
        for model in ("A", "B", "C"):
            for uw in (False, True):
                if model == "A" and uw:
                    for k in ("y2", "cum36", "y2_owner"):
                        row["A_uw_" + k] = row["A_plan_" + k]
                    continue
                r = ramp(p, model, uw)
                tag = "%s_%s_" % (model, "uw" if uw else "plan")
                owner = {"A": p["owner_time_slot"], "B": p["owner_time_hourly"], "C": p["owner_time_hybrid"]}[model]
                row[tag + "y2"] = r["y2"]
                row[tag + "y2_owner"] = r["y2"] - 12 * owner
                row[tag + "cum36"] = r["cum36_net"]
        # capacity check on the steady-state grid of this draw
        aggb = hourly_cells(p, 1.0)
        mem = hybrid_members(p, 1.0)
        aggc = hourly_cells(p, 1.0, mem["reserved"], p["hyb_cannibalization"])
        max_util = max(max_util, aggb["max_cell_util"], aggc["max_cell_util"])
        row["max_cell_util"] = max(aggb["max_cell_util"], aggc["max_cell_util"])
        for k in ("u_wd_peak", "slot_occupancy", "user_cac", "user_churn", "bookings_per_user", "rent_psf"):
            row[k] = p[k]
        rows.append(row)
    return rows, max_util


# ------------------------------------------------------------------------------------
# Sensitivity
# ------------------------------------------------------------------------------------
STRUCTURAL = {"racks", "sqft", "hourly_demand_mult"}


def tornado(base, assump, fn, top=12):
    b0 = fn(base)
    out = []
    for k, v in assump.items():
        if k in STRUCTURAL or v["high"] == v["low"]:
            continue
        lo = fn(dict(base, **{k: v["low"]}))
        hi = fn(dict(base, **{k: v["high"]}))
        if abs(hi - lo) < 1e-6:
            continue
        out.append((k, v["low"], v["high"], lo, hi, abs(hi - lo)))
    out.sort(key=lambda r: -r[5])
    return b0, out[:top]


def threshold(base, key, lo, hi, uw=False, metric="steady"):
    """Value of `key` at which B's cash flow equals A's (others at mid)."""
    def d(x):
        q = dict(base, **{key: x})
        if metric == "steady":
            return steady(q, "B", uw)["cf"] - steady(q, "A", uw)["cf"]
        return ramp(q, "B", uw)["cum36_net"] - ramp(q, "A", uw)["cum36_net"]
    return bisect(d, lo, hi), d(lo), d(hi)


# ------------------------------------------------------------------------------------
# Reporting helpers
# ------------------------------------------------------------------------------------
def money(x, d=0):
    if x is None:
        return "n/a"
    if x == float("inf"):
        return "never"
    s = "{:,.{d}f}".format(abs(x), d=d)
    return ("-$" if x < 0 else "$") + s


def pc(x, d=0):
    return "n/a" if x is None else "{:.{d}f}%".format(100 * x, d=d)


def table(headers, rows):
    out = ["| " + " | ".join(headers) + " |", "|" + "|".join(["---"] * len(headers)) + "|"]
    for r in rows:
        out.append("| " + " | ".join(str(c) for c in r) + " |")
    return "\n".join(out)


def yrs(months):
    if months is None or months == float("inf"):
        return "never"
    return "%.1f yr (m%.0f)" % (months / 12.0, months)


def load_overrides(path, assump):
    with open(path) as fh:
        data = json.load(fh)
    for k, v in data.items():
        if k in SETTINGS and not isinstance(v, dict):
            SETTINGS[k] = v
            continue
        if k not in assump:
            assump[k] = {"low": v.get("mid"), "mid": v.get("mid"), "high": v.get("mid"),
                         "tag": v.get("tag", "[OVERRIDE]"), "note": v.get("note", ""), "mc": True, "group": None}
        for f in ("low", "mid", "high", "tag", "note", "mc", "group"):
            if f in v:
                assump[k][f] = v[f]
    return assump


# ------------------------------------------------------------------------------------
# Main
# ------------------------------------------------------------------------------------
def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--runs", type=int, default=5000)
    ap.add_argument("--seed", type=int, default=20261204)
    ap.add_argument("--overrides", default=None)
    args = ap.parse_args()

    assump = {k: dict(v) for k, v in ASSUMPTIONS.items()}
    if args.overrides:
        load_overrides(args.overrides, assump)
    P = mid_params(assump)
    checks = []

    def check(name, ok, detail):
        checks.append((name, "PASS" if ok else "FAIL", detail))

    # ---------- steady state ----------
    SS = {}
    for m in ("A", "B", "C"):
        SS[(m, False)] = steady(P, m, False)
        SS[(m, True)] = steady(P, m, True)
    BE = {}
    for m in ("A", "B", "C"):
        for uw in (False, True):
            BE[(m, uw, False)] = breakeven(P, m, uw, False)
            BE[(m, uw, True)] = breakeven(P, m, uw, True)
    RP = {}
    for m in ("A", "B", "C"):
        for uw in (False, True):
            RP[(m, uw)] = ramp(P, m, uw, keep_months=True)

    # ---------- reconciliation with cost report ----------
    a = SS[("A", False)]
    seats = a["members"]
    contrib = (a["gross"] - a["sales_tax"] - a["payment_fees"] - a["acquisition"]) / seats
    check("A fixed cost = report Plan $5,860/mo", abs(a["fixed_total"] - 5860) < 1, money(a["fixed_total"], 2))
    check("A contribution/seat = report $237.32", abs(contrib - 237.32) < 0.02, money(contrib, 2))
    be_a = BE[("A", False, False)]["seats"]
    check("A break-even = report 24.7 seats (Plan)", abs(be_a - 24.7) < 0.1, "%.2f seats" % be_a)
    be_mid = 6119 / contrib
    check("Report 3-pod *Mid* column ($6,119) -> ~25.8 ('about 26 of 36')", abs(be_mid - 25.8) < 0.1,
          "%.2f seats (Plan column is the shared base here; task's '26' is the Mid column)" % be_mid)
    be_ao = BE[("A", False, True)]["seats"]
    check("A break-even incl. owner = report 30.2", abs(be_ao - 30.2) < 0.15, "%.2f seats" % be_ao)
    check("A cash flow at 92% = report +$2,000/mo", abs(a["cf"] - 2000) < 15, money(a["cf"]))
    cap_a = capex(P, "A")
    check("A site tranche T1+reserve+contingency = report ~$158k",
          abs(P["capex_T1"] + P["reserve"] + P["contingency"] - 157900) < 1,
          money(P["capex_T1"] + P["reserve"] + P["contingency"]))
    pb = cap_a["deployed"] / (a["cf"] * 12)
    check("A simple payback = report ~5.8 yr", abs(pb - 5.8) < 0.1, "%.2f yr on %s deployed" % (pb, money(cap_a["deployed"])))
    rr = ramp(P, "A", False, cac_on_growth=False)
    check("A ramp (report method, no growth CAC): low point ~ report -$4.0k",
          abs(rr["op_low"] - (-4000)) < 1500, money(rr["op_low"]))
    check("A ramp: first cash-positive month ~ report m7", rr["first_pos"] in (6, 7, 8), "m%s" % rr["first_pos"])
    check("A ramp: cumulative at m24 ~ report +$21.9k", abs(sum(rr["cf"][:24]) - 21900) < 2500,
          money(sum(rr["cf"][:24])))
    # capacity
    for m in ("B", "C"):
        agg = SS[(m, False)]["agg"]
        check("%s: no hour sells more than 12 racks (max cell util <= 1)" % m, agg["max_cell_util"] <= 1.0 + 1e-9,
              "max %.3f" % agg["max_cell_util"])
        check("%s: booked rack-hours <= capacity" % m, agg["booked_rh"] + agg["member_rh"] <= agg["cap_rh"] + 1e-6,
              "%.0f + %.0f members <= %.0f" % (agg["booked_rh"], agg["member_rh"], agg["cap_rh"]))
    hi = dict(P, **{k: assump[k]["high"] for k in assump if k.startswith("u_")})
    hi["hourly_demand_mult"] = 2.0
    agg_hi = hourly_cells(hi, 1.0)
    check("B at 2x high demand: still capped at 12 racks/hour", agg_hi["max_cell_util"] <= 1.0 + 1e-9,
          "max %.3f, lost %.0f rack-h/mo" % (agg_hi["max_cell_util"], agg_hi["lost_rh"]))
    # hybrid with 0 lanes == hourly (except owner)
    c0 = steady(dict(P, hyb_reserved_lanes=0), "C")
    check("C with 0 reserved lanes == B cash flow", abs(c0["cf"] - SS[("B", False)]["cf"]) < 1e-6,
          "%s vs %s" % (money(c0["cf"]), money(SS[("B", False)]["cf"])))
    # units
    check("Units: steady monthly x12 vs year-3 of ramp (A, at steady state)",
          abs(RP[("A", False)]["y3"] - 12 * (a["cf"] - 0)) < 12 * 250,
          "y3 %s vs 12x steady %s (diff = growth CAC/ramp tail)" % (money(RP[("A", False)]["y3"]), money(12 * a["cf"])))
    check("UW case removes all fee income (B)", SS[("B", True)]["gross_fee"] == 0.0, money(SS[("B", True)]["gross_fee"]))

    # ---------- Monte Carlo ----------
    print("Running Monte Carlo (%d runs)..." % args.runs, file=sys.stderr)
    rows, max_util = monte_carlo(assump, args.runs, args.seed)
    check("Monte Carlo: max hourly cell utilization over all draws <= 1", max_util <= 1.0 + 1e-9, "max %.3f" % max_util)
    MC = {}
    for m in ("A", "B", "C"):
        for case in ("plan", "uw"):
            y2 = [r["%s_%s_y2" % (m, case)] for r in rows]
            y2o = [r["%s_%s_y2_owner" % (m, case)] for r in rows]
            c36 = [r["%s_%s_cum36" % (m, case)] for r in rows]
            MC[(m, case)] = {"p_loss": sum(1 for x in y2 if x < 0) / len(y2),
                             "p_loss_owner": sum(1 for x in y2o if x < 0) / len(y2o),
                             "y2": [pct(y2, q) for q in (0.1, 0.5, 0.9)],
                             "c36": [pct(c36, q) for q in (0.1, 0.5, 0.9)]}
    for case in ("plan", "uw"):
        MC[("BvA", case)] = sum(1 for r in rows if r["B_%s_y2" % case] > r["A_%s_y2" % case]) / len(rows)
        MC[("CvA", case)] = sum(1 for r in rows if r["C_%s_y2" % case] > r["A_%s_y2" % case]) / len(rows)
        MC[("BvA36", case)] = sum(1 for r in rows if r["B_%s_cum36" % case] > r["A_%s_cum36" % case]) / len(rows)
        MC[("CvA36", case)] = sum(1 for r in rows if r["C_%s_cum36" % case] > r["A_%s_cum36" % case]) / len(rows)
        MC[("CvB36", case)] = sum(1 for r in rows if r["C_%s_cum36" % case] > r["B_%s_cum36" % case]) / len(rows)

    # ---------- Sensitivity ----------
    TOR = {}
    for m in ("A", "B", "C"):
        TOR[m] = tornado(P, assump, lambda q, m=m: steady(q, m)["cf"])
    TOR["B-A"] = tornado(P, assump, lambda q: steady(q, "B")["cf"] - steady(q, "A")["cf"])
    TOR["B-A uw"] = tornado(P, assump, lambda q: steady(q, "B", True)["cf"] - steady(q, "A", True)["cf"])

    # ---------- Thresholds (B vs A) ----------
    TH = []
    specs = [
        ("hourly_demand_mult", 0.01, 3.0, "x mid demand (all tiers)"),
        ("u_wd_peak", 0.0, 1.5, "weekday peak demand ratio (other tiers at mid)"),
        ("hourly_price_mult", 0.2, 2.0, "x mid hourly prices"),
        ("bookings_per_user", 0.3, 40.0, "bookings/user/month"),
        ("user_churn", 0.0, 1.0, "monthly app-user churn"),
        ("user_cac", 0.0, 3000.0, "$ CAC per app user"),
        ("slot_occupancy", 0.3, 1.0, "slot occupancy (A side)"),
        ("rent_psf", 5.0, 30.0, "$/sqft rent (hits both)"),
    ]
    for key, lo, hi_, desc in specs:
        for uw in (False, True):
            x, dlo, dhi = threshold(P, key, lo, hi_, uw)
            extra = ""
            if key == "hourly_demand_mult" and x is not None:
                q = dict(P, hourly_demand_mult=x)
                agg = hourly_cells(q, 1.0)
                rv = hourly_revenue(q, agg, uw)
                extra = "overall util %s, %.0f rack-h/mo, %.0f active users" % (
                    pc(agg["booked_rh"] / agg["cap_rh"], 1), agg["booked_rh"], rv["users"])
            if key == "u_wd_peak" and x is not None:
                extra = "weekday-peak served util ~%s" % pc(min(x, P["max_fill"]))
            TH.append((key, desc, "UW" if uw else "Plan", x, dlo, dhi, extra))
    TH36 = []
    for uw in (False, True):
        x, dlo, dhi = threshold(P, "hourly_demand_mult", 0.01, 3.0, uw, metric="cum36")
        extra = ""
        if x is not None:
            agg = hourly_cells(dict(P, hourly_demand_mult=x), 1.0)
            extra = "steady util %s" % pc(agg["booked_rh"] / agg["cap_rh"], 1)
        TH36.append(("UW" if uw else "Plan", x, extra))

    # ---------- Joint stress: all hourly cost/behaviour inputs at their bad end ----------
    STRESS = {k: assump[k]["high"] for k in ("user_cac", "user_churn", "no_show", "late_cancel",
                                               "ins_surcharge_hourly", "cleaning_uplift_hourly", "dispute_rate",
                                               "clean_per_visit", "wear_per_rack_hour", "saas_monthly",
                                               "util_variable_share", "dispute_loss_share")}
    STRESS.update({"bookings_per_user": assump["bookings_per_user"]["low"],
                   "resale_success": assump["resale_success"]["low"],
                   "max_fill": assump["max_fill"]["low"], "peak_spill": assump["peak_spill"]["low"]})
    THS = []
    for uw in (False, True):
        q = dict(P, **STRESS)
        x, dlo, dhi = threshold(q, "hourly_demand_mult", 0.01, 5.0, uw)
        extra = ""
        if x is not None:
            agg = hourly_cells(dict(q, hourly_demand_mult=x), 1.0)
            extra = "overall util %s, %.0f active users" % (
                pc(agg["booked_rh"] / agg["cap_rh"], 1),
                hourly_revenue(dict(q, hourly_demand_mult=x), agg, uw)["users"])
        THS.append(("UW" if uw else "Plan", x, extra))

    # ---------- Scenario toggles ----------
    SCEN = []
    cols = [("A", False), ("B", False), ("B", True), ("C", False), ("C", True)]

    def scen(label, pmod, setmod=None):
        saved = dict(SETTINGS)
        SETTINGS.update(setmod or {})
        q = dict(P, **pmod)
        r = [label] + [steady(q, m, uw)["cf"] for m, uw in cols] + \
            [ramp(q, m, uw)["cum36_net"] for m, uw in (("B", False), ("B", True), ("C", True))]
        SETTINGS.clear()
        SETTINGS.update(saved)
        SCEN.append(r)
    scen("Base (mid)", {})
    scen("Custom app build instead of white-label SaaS", {}, {"APP_MODE": "custom"})
    scen("Open 24/7 (night tier demand applies)", {"open_hour": 0, "close_hour": 24})
    scen("Open 6 AM-9 PM", {"open_hour": 6, "close_hour": 21})
    scen("No whole-pod or trainer rentals", {"pod_share": 0.0, "trainer_share": 0.0})
    scen("No credit packs", {"pack_share": 0.0})
    scen("All prices quoted plus tax (+9.35%)", {k: P[k] * (1 + P["sales_tax"]) for k in
                                                 ("slot_price_sunrise", "slot_price_flex", "slot_price_sunset",
                                                  "price_peak", "price_shoulder", "price_offpeak",
                                                  "hyb_price_5day", "hyb_price_3day", "hyb_price_2day")})
    scen("Hourly ops stress (CAC, churn, no-show, costs at bad end; demand mid)", STRESS)
    scen("Rent $16/sqft", {"rent_psf": 16.0})
    scen("Hourly demand at 60% of mid", {"hourly_demand_mult": 0.6})

    # ---------- Hybrid lane sweep ----------
    SWEEP = []
    for lanes in range(0, 25, 4):
        q = dict(P, hyb_reserved_lanes=lanes)
        sp, su = steady(q, "C"), steady(q, "C", True)
        rp, ru = ramp(q, "C"), ramp(q, "C", True)
        SWEEP.append((lanes, sp["cf"], su["cf"], rp["cum36_net"], ru["cum36_net"], sp["members"]))

    # ================================ write files ===================================
    with open(os.path.join(HERE, "ramp_monthly.csv"), "w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["model", "case", "month", "gross_core", "gross_fee", "sales_tax", "payment_fees",
                    "variable_total", "fixed_total", "cash_flow_before_owner", "cash_flow_after_owner",
                    "cumulative_before_owner", "members", "active_users", "booked_rack_hours"])
        for (m, uw), r in RP.items():
            for i, mo in enumerate(r["months"]):
                w.writerow([m, "uw" if uw else "plan", i + 1] + ["%.2f" % mo[k] for k in
                           ("gross_core", "gross_fee", "sales_tax", "payment_fees", "variable_total",
                            "fixed_total", "cf", "cf_after_owner")] +
                           ["%.2f" % r["cum"][i], "%.2f" % mo.get("members", 0), "%.1f" % mo.get("users", 0),
                            "%.1f" % mo.get("booked_rh", 0)])
    with open(os.path.join(HERE, "monte_carlo_runs.csv"), "w", newline="") as fh:
        keys = list(rows[0].keys())
        w = csv.DictWriter(fh, fieldnames=keys)
        w.writeheader()
        for r in rows:
            w.writerow({k: ("%.4f" % v if isinstance(v, float) else v) for k, v in r.items()})
    with open(os.path.join(HERE, "tornado.csv"), "w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["metric", "param", "low_value", "high_value", "cf_at_low", "cf_at_high", "swing"])
        for m, (b0, rows_t) in TOR.items():
            for r in rows_t:
                w.writerow([m] + [r[0]] + ["%.4g" % r[1], "%.4g" % r[2], "%.0f" % r[3], "%.0f" % r[4], "%.0f" % r[5]])

    L = []
    W = L.append
    W("# Slot Strength business-model comparison: Slot vs Hourly vs Hybrid")
    W("")
    W("Generated by `python3 reports/business-model-comparison/model.py --runs %d --seed %d`%s. "
      "All $ are **per month** unless labelled annual/year/36-month. Prices are tax-inclusive. "
      "Shared cost base = cost report's three-pod **Plan** column ($5,860/mo cash fixed). "
      "*Plan* = all fee income counted; *UW* (underwriting) = no-show, late-cancel, breakage and overstay income set to zero. "
      "Cash flow is **before owner time** unless stated." % (args.runs, args.seed,
                                                             " with overrides `%s`" % args.overrides if args.overrides else ""))
    W("")
    W("## 1. Headline")
    W("")
    hdr = ["Metric", "A Slot", "B Hourly (Plan)", "B Hourly (UW)", "C Hybrid (Plan)", "C Hybrid (UW)"]
    cols = [("A", False), ("B", False), ("B", True), ("C", False), ("C", True)]

    def be_txt(m, uw, owner=False):
        b = BE[(m, uw, owner)]
        if m == "A":
            return "%.1f of 36 seats (%s)" % (b["seats"], pc(b["pct"]))
        if m == "B":
            return "%s rack-h util" % pc(b["util"], 1)
        u = "%s hourly util with members at plan" % pc(b["util"], 1) if b["util"] is not None else "n/a"
        if b["member_fill"] is None:
            f = "members alone cannot cover it"
        elif b["member_fill"] == 0.0:
            f = "hourly at plan covers it with zero members"
        else:
            f = "or %s member fill with hourly at plan" % pc(b["member_fill"])
        return "%s; %s" % (u, f)

    rows_h = [
        ["Steady-state cash flow / mo"] + [money(SS[c]["cf"]) for c in cols],
        ["Steady-state cash flow after owner time / mo"] + [money(SS[c]["cf_after_owner"]) for c in cols],
        ["Break-even (cash)"] + [be_txt(m, uw) for m, uw in cols],
        ["Break-even incl. owner time"] + [be_txt(m, uw, True) for m, uw in cols],
        ["Deployed capital (excl. reserve/contingency)"] + [money(RP[c]["capex"]["deployed"]) for c in cols],
        ["Cash low point incl. capex"] + [money(RP[c]["cash_low"]) for c in cols],
        ["Operating low point (reserve draw; reserve $35k)"] + [money(RP[c]["op_low"]) for c in cols],
        ["First cash-positive month"] + ["m%s" % RP[c]["first_pos"] for c in cols],
        ["Payback on deployed capital"] + [yrs(RP[c]["payback_months"]) for c in cols],
        ["Year-2 cash flow (deterministic)"] + [money(RP[c]["y2"]) for c in cols],
        ["36-mo cumulative cash net of capex (deterministic)"] + [money(RP[c]["cum36_net"]) for c in cols],
        ["MC P(year-2 cash flow < 0)"] + [pc(MC[(m, "uw" if uw else "plan")]["p_loss"], 1) for m, uw in cols],
        ["MC P(year-2 < 0) after owner time"] + [pc(MC[(m, "uw" if uw else "plan")]["p_loss_owner"], 1) for m, uw in cols],
        ["MC year-2 cash flow P10 / P50 / P90 (annual)"] + [
            " / ".join(money(x) for x in MC[(m, "uw" if uw else "plan")]["y2"]) for m, uw in cols],
        ["MC 36-mo cum. cash net of capex P10 / P50 / P90"] + [
            " / ".join(money(x) for x in MC[(m, "uw" if uw else "plan")]["c36"]) for m, uw in cols],
    ]
    W(table(hdr, rows_h))
    W("")
    W("Paired Monte Carlo (same draw for all models): P(B year-2 > A) = %s plan / %s UW; "
      "P(B 36-mo cum > A) = %s plan / %s UW; P(C 36-mo cum > A) = %s plan / %s UW; P(C 36-mo cum > B) = %s plan / %s UW." % (
          pc(MC[("BvA", "plan")], 1), pc(MC[("BvA", "uw")], 1), pc(MC[("BvA36", "plan")], 1),
          pc(MC[("BvA36", "uw")], 1), pc(MC[("CvA36", "plan")], 1), pc(MC[("CvA36", "uw")], 1),
          pc(MC[("CvB36", "plan")], 1), pc(MC[("CvB36", "uw")], 1)))
    W("")

    # ---------- P&L ----------
    W("## 2. Steady-state monthly P&L")
    W("")
    pl_rows = []

    def line(label, f):
        pl_rows.append([label] + [f(SS[c]) for c in cols])
    line("Gross core revenue (tax-incl.)", lambda s: money(s["gross_core"]))
    line("  of which memberships", lambda s: money(s.get("member_rev", s["gross_core"] if s["members"] and not s.get("users") else 0)))
    line("Fee income (own line)", lambda s: money(s["gross_fee"]))
    for fk, lab in (("no_show_retained", "  no-show retained"), ("late_cancel_retained", "  late-cancel retained"),
                    ("pack_breakage", "  credit-pack breakage"), ("overstay_fees", "  overstay fees")):
        line(lab, lambda s, fk=fk: money(s["fee_lines"].get(fk, 0.0)))
    line("**Gross total**", lambda s: "**%s**" % money(s["gross"]))
    line("Sales tax (9.35% inside price)", lambda s: money(-s["sales_tax"]))
    line("Payment fees (Stripe)", lambda s: money(-s["payment_fees"]))
    line("Disputes/chargebacks", lambda s: money(-s["disputes"]))
    line("Acquisition (churn x CAC)", lambda s: money(-s["acquisition"]))
    line("Cleaning/wear per visit", lambda s: money(-s["clean_wear"]))
    line("Rent", lambda s: money(-s["fixed"]["rent"]))
    line("Utilities", lambda s: money(-s["fixed"]["utilities"]))
    line("Cleaning (fixed)", lambda s: money(-s["fixed"]["cleaning_fixed"]))
    line("Insurance", lambda s: money(-s["fixed"]["insurance"]))
    line("Booking software", lambda s: money(-s["fixed"]["booking_software"]))
    line("Other fixed (report lines)", lambda s: money(-s["fixed"]["other_fixed"]))
    line("**Fixed total**", lambda s: "**%s**" % money(-s["fixed_total"]))
    line("**Cash flow before owner time**", lambda s: "**%s**" % money(s["cf"]))
    line("Owner time (imputed)", lambda s: money(-s["owner"]))
    line("**Cash flow after owner time**", lambda s: "**%s**" % money(s["cf_after_owner"]))
    line("Annualized cash flow before owner", lambda s: money(12 * s["cf"]))
    line("Members", lambda s: "%.1f" % s["members"])
    line("Active app users / trainers", lambda s: "%.0f / %.1f" % (s.get("users", 0), s.get("trainers", 0)))
    line("Card transactions / mo", lambda s: "%.0f" % s.get("card_txns", 0))
    W(table(["Line ($/mo)", "A Slot", "B Plan", "B UW", "C Plan", "C UW"], pl_rows))
    W("")

    # ---------- hourly demand ----------
    W("## 3. Hourly demand and the peak-capacity constraint (steady state)")
    W("")
    drow = []
    for m in ("B", "C"):
        agg = SS[(m, False)]["agg"]
        tot = agg["booked_rh"]
        drow.append([m, pc(agg["booked_rh"] / agg["cap_rh"], 1),
                     pc(agg["tier_rh"]["peak"] / agg["tier_cap"]["peak"], 1),
                     pc(agg["tier_rh"]["shoulder"] / agg["tier_cap"]["shoulder"], 1),
                     pc(agg["tier_rh"]["offpeak"] / agg["tier_cap"]["offpeak"], 1),
                     pc(agg["tier_rh"]["peak"] / tot if tot else 0, 1),
                     "%.0f" % agg["booked_rh"], "%.0f" % agg["member_rh"], "%.0f" % agg["spill_rh"],
                     "%.0f" % agg["lost_rh"], "%.0f" % agg["resold_rh"], "%.3f" % agg["max_cell_util"]])
    W(table(["Model", "Hourly util (all open rack-h)", "Peak util", "Shoulder util", "Off-peak util",
             "Peak share of booked", "Booked rack-h/mo", "Member rack-h/mo", "Spilled to shoulder",
             "Lost demand", "Resold via waitlist", "Max hour util"], drow))
    W("")
    W("Capacity = 12 racks x %d open hours x 30.44 days = %.0f rack-hours/month. Slot model A reserves "
      "%.0f rack-hours/month (Sunrise 2 h + Flex 5 h + Sunset 2 h windows x 12 racks x 21.74 weekdays x 92%%) and earns "
      "%s per reserved rack-hour; B earns %s per booked rack-hour (Plan)." % (
          P["close_hour"] - P["open_hour"], SS[("B", False)]["agg"]["cap_rh"],
          9 * 12 * SETTINGS["WD_DAYS"] * P["slot_occupancy"],
          money(SS[("A", False)]["gross"] / (9 * 12 * SETTINGS["WD_DAYS"] * P["slot_occupancy"]), 2),
          money(SS[("B", False)]["gross"] / SS[("B", False)]["booked_rh"], 2)))
    W("")
    agg_hi2 = hourly_cells(dict(P, **{k: assump[k]["high"] for k in assump if k.startswith("u_")}), 1.0)
    W("Stress test, all demand tiers at **high**: weekday-peak served util %s, max hour util %.3f, "
      "%.0f rack-h/mo spilled to shoulder, %.0f rack-h/mo turned away. Excess peak demand is capped at "
      "%s of 12 racks and only %s of it rebooks into shoulder hours." % (
          pc(agg_hi2["tier_rh"]["peak"] / agg_hi2["tier_cap"]["peak"], 1), agg_hi2["max_cell_util"],
          agg_hi2["spill_rh"], agg_hi2["lost_rh"], pc(P["max_fill"]), pc(P["peak_spill"])))
    W("")

    # ---------- break-even ----------
    W("## 4. Break-even")
    W("")
    W(table(["Model / case", "Cash break-even", "Incl. owner time"],
            [["%s %s" % (m, "UW" if uw else "Plan"), be_txt(m, uw), be_txt(m, uw, True)] for m, uw in cols]))
    W("")
    bb = BE[("B", False, False)]
    W("B Plan break-even = %.0f booked rack-hours/month, about %.0f active users (demand at %s of mid). "
      "B UW break-even = %s util." % (bb["rh"], bb["users"], pc(bb["mult"]), pc(BE[("B", True, False)]["util"], 1)))
    W("")

    # ---------- ramp ----------
    W("## 5. 36-month ramp (deterministic, mid inputs)")
    W("")
    W(table(["Model / case", "Year 1", "Year 2", "Year 3", "Op. low point", "Cash low incl. capex",
             "First CF+ month", "Payback", "36-mo net of capex", "Total funding incl. reserve"],
            [["%s %s" % (m, "UW" if uw else "Plan"), money(RP[(m, uw)]["y1"]), money(RP[(m, uw)]["y2"]),
              money(RP[(m, uw)]["y3"]), money(RP[(m, uw)]["op_low"]), money(RP[(m, uw)]["cash_low"]),
              "m%s" % RP[(m, uw)]["first_pos"], yrs(RP[(m, uw)]["payback_months"]),
              money(RP[(m, uw)]["cum36_net"]), money(RP[(m, uw)]["capex"]["funding"])] for m, uw in cols]))
    W("")
    W("Ramp: A follows the report Plan path (18 members at opening -> 30 at m12 -> 33.1 at m18). B starts at "
      "%s of steady demand and reaches steady state at m%d (no presale commitments). C's members ramp like A, its "
      "hourly side like B. CAC is charged on net new users/members after month 1 (opening cohort covered by launch "
      "marketing in capex). All capex at month 0 (pod-3 staging ignored). Monthly detail: `ramp_monthly.csv`." % (
          pc(P["hourly_open_frac"]), P["hourly_ramp_months"]))
    W("")
    # quarter snapshot
    qrows = []
    for mo in (1, 3, 6, 9, 12, 18, 24, 30, 36):
        qrows.append(["m%d" % mo] + [money(RP[c]["cf"][mo - 1]) for c in cols])
    W(table(["Month CF"] + [h for h in hdr[1:]], qrows))
    W("")

    # ---------- tornado ----------
    W("## 6. Sensitivity (steady-state monthly cash flow, one input low->high, others at mid)")
    W("")
    for key, title in (("B-A", "A-vs-B gap (B minus A), Plan"), ("B-A uw", "A-vs-B gap (B minus A), UW"),
                       ("A", "A Slot"), ("B", "B Hourly, Plan"), ("C", "C Hybrid, Plan")):
        b0, rows_t = TOR[key]
        W("**%s** (base %s)" % (title, money(b0)))
        W("")
        W(table(["Input", "Tag", "Low -> High", "CF at low", "CF at high", "Swing"],
                [[r[0], assump[r[0]]["tag"], "%g -> %g" % (r[1], r[2]), money(r[3]), money(r[4]), money(r[5])]
                 for r in rows_t[:10]]))
        W("")

    # ---------- thresholds ----------
    W("## 7. What flips the conclusion: values at which B's steady cash flow equals A's")
    W("")
    W(table(["Input", "Meaning", "Case", "Break-even value (B = A)", "Mid value", "Gap at range ends", "Note"],
            [[k, d, c, ("%.3g" % x) if x is not None else "no flip in range", "%g" % P[k],
              "%s / %s" % (money(dl), money(dh)), e] for k, d, c, x, dl, dh, e in TH]))
    W("")
    W("On **36-month cumulative cash** (includes B's slower ramp and app capex), B beats A once demand is above: " +
      "; ".join("%s %s (%s)" % (c, ("%.2fx mid" % x) if x is not None else "n/a", e) for c, x, e in TH36) + ".")
    W("")

    W("**Joint stress** (CAC $%g, churn %s, no-show %s, late-cancel %s, %g bookings/user, fill cap %s, spill %s, "
      "insurance surcharge %s, all hourly cost lines at high): B beats A once demand exceeds " % (
          STRESS["user_cac"], pc(STRESS["user_churn"]), pc(STRESS["no_show"]), pc(STRESS["late_cancel"]),
          STRESS["bookings_per_user"], pc(STRESS["max_fill"]), pc(STRESS["peak_spill"]),
          pc(STRESS["ins_surcharge_hourly"])) +
      "; ".join("%s %s (%s)" % (c, ("%.2fx mid" % x) if x is not None else "n/a", e) for c, x, e in THS) + ".")
    W("")

    # ---------- scenarios ----------
    W("## 7b. Scenario toggles (steady-state monthly cash flow before owner; 36-month net of capex)")
    W("")
    W(table(["Scenario", "A", "B Plan", "B UW", "C Plan", "C UW", "B Plan 36-mo", "B UW 36-mo", "C UW 36-mo"],
            [[r[0]] + [money(x) for x in r[1:]] for r in SCEN]))
    W("")

    # ---------- hybrid sweep ----------
    W("## 8. Hybrid: how many prime lanes to reserve for members (of 24)")
    W("")
    W(table(["Reserved lanes", "Members", "Steady CF Plan", "Steady CF UW", "36-mo net Plan", "36-mo net UW"],
            [[l, "%.1f" % mm, money(sp), money(su), money(rp), money(ru)] for l, sp, su, rp, ru, mm in SWEEP]))
    W("")

    # ---------- MC detail ----------
    W("## 9. Monte Carlo detail (%d runs, triangular(low, mid, high))" % args.runs)
    W("")
    W(table(["Model / case", "P(Y2 < 0)", "P(Y2 < 0) after owner", "Y2 P10", "Y2 P50", "Y2 P90",
             "36-mo P10", "36-mo P50", "36-mo P90"],
            [["%s %s" % (m, c)] + [pc(MC[(m, c)]["p_loss"], 1), pc(MC[(m, c)]["p_loss_owner"], 1)] +
             [money(x) for x in MC[(m, c)]["y2"]] + [money(x) for x in MC[(m, c)]["c36"]]
             for m in ("A", "B", "C") for c in ("plan", "uw")]))
    W("")
    W("Sampling: hourly-demand tiers share one draw (fully correlated); membership demand (slot occupancy, hybrid "
      "fill, opening members) shares another; the two are correlated at rho = %.1f. Prices and policy values are "
      "held at mid (they are choices, not uncertainties). Shared costs (rent, other fixed) use the same draw for "
      "all three models, so differences are paired. Runs: `monte_carlo_runs.csv`." % SETTINGS["RHO_MEMBER_HOURLY"])
    W("")

    # ---------- checks ----------
    W("## 10. Sanity checks and reconciliation with the cost report")
    W("")
    W(table(["Check", "Result", "Value"], checks))
    W("")
    W("Note: the report's \"26 of 36\" break-even is its three-pod **Mid** column ($6,119/mo fixed). The task asked "
      "for the **Plan** column ($5,860) as the shared base, which breaks even at 24.7 seats; both reconcile above.")
    W("")

    # ---------- assumptions ----------
    W("## 11. Assumption register")
    W("")
    W(table(["Key", "Low", "Mid", "High", "MC", "Tag", "Source / rationale"],
            [[k, "%g" % v["low"], "%g" % v["mid"], "%g" % v["high"], "yes" if (v["mc"] and v["high"] > v["low"]) else "",
              v["tag"], v["note"].replace("|", "/")] for k, v in assump.items()]))
    W("")
    W("Settings: %s" % json.dumps({k: v for k, v in SETTINGS.items()}, default=str))
    W("")
    with open(os.path.join(HERE, "results.md"), "w") as fh:
        fh.write("\n".join(L))

    # console summary
    print("\n".join(L[:30]))
    fails = [c for c in checks if c[1] == "FAIL"]
    print("\nChecks: %d pass, %d fail" % (len(checks) - len(fails), len(fails)))
    for c in fails:
        print("FAIL:", c)


if __name__ == "__main__":
    main()
