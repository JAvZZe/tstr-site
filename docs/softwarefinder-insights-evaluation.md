# Software Finder YouTube Insights — TSTR Hub Evaluation

**Source:** `/run/media/alber-ai/AI_DATA/AI_PROJECTS_SPACE/ACTIVE_PROJECTS/TSTR/youtube-insights-softwarefinder-2026-11-05.md`
**Date:** 2026-11-05
**Task:** t_57f3461a

## Status Summary

| # | Insight | Status | Owner Action |
|---|---------|--------|--------------|
| 1 | Pay-per-lead + sponsored listings revenue model | ✅ Implemented (t_2382d614, t_c5ca1099) | LOI outreach pack + pricing experiment |
| 2 | Content volume for LLM visibility | ⚠️ Partial — PSEO pages exist; no systematic content pipeline | Queue content generation task |
| 3 | Buyer intake flow (short consult / structured form) | ✅ Implemented (t_0b252eff) | RFQ extended with auto-shortlisting |
| 4 | Vendor ICP fields | ✅ Implemented (t_93ecd81c) | Migration 20261105000000 + backfill |
| 5 | Mix large + small labs 3:2 ratio | ❌ Not implemented | Needs ranking logic change in shortlisting |
| 6 | 3-month revenue validation milestone | ⚠️ Needs al decision on date + threshold | Flag for al |

## Detailed Evaluation

### 1. Pay-per-lead + sponsored listing revenue model — APPLIED
- Pricing experiment plan produced (t_2382d614): A/B/C/unqualified lead tiers, $15-30/lead, anti-gaming refund.
- LOI outreach pack (t_c5ca1099): 10 target labs, email template, 1-page LOI, tracking.
- Sponsored listings: pricing page exists (`pricing.astro`); Tier 3 subs planned.
- **Remaining:** Execute outreach, collect 3-5 signed LOIs. Already tracked in t_c5ca1099.

### 2. Content volume for LLM visibility — PARTIAL
- PSEO pages exist (`europe-pseo.astro`, `saudi-energy-hub`, `[category]/[region]`).
- No systematic content pipeline yet. Recommended: comparison articles, "best X testing lab" lists, category landing pages.
- **Action:** Queue task for content pipeline. Needs al's input on content budget/scope.

### 3. Buyer intake flow — APPLIED
- RFQ endpoint extended with structured fields (test_type, standard, industry, volume, location, timeline) + auto-shortlisting scoring.
- **Remaining:** Add optional 10-15 min consult booking (human-in-the-loop). Low priority until volume justifies cost (caveat in report).

### 4. Vendor ICP fields — APPLIED
- Migration added target_industries[], test_types[], min/max company size, certifications[].
- Best-effort backfill from existing data.

### 5. Mix large + small labs 3:2 ratio — NOT IMPLEMENTED
- Auto-shortlisting currently scores by certifications/industries/geography only.
- Need to add lab-size classification (large vs small/niche) and enforce 3:2 mix in recommendation output.
- **Action:** Queue engineering task to add size tier + ratio enforcement.

### 6. 3-month revenue validation milestone — NEEDS AL DECISION
- Report recommends validating revenue path within 3 months of launch.
- TSTR launch date and revenue threshold not yet defined.
- **Flag for al:** Confirm launch date baseline and revenue target (e.g., $X MRR or N paid leads).

## Decisions Needed from Al
1. Content budget/scope for LLM-visibility content pipeline (insight #2).
2. Launch date baseline + revenue threshold for 3-month validation (insight #6).
3. Whether to add human consult booking now or defer until lead volume justifies cost (insight #3 caveat).