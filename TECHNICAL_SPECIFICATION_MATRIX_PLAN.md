# Technical Specification Matrix — Plan & Research

**Date:** 2026-09-01
**Author:** Hermes Agent (tstr-hub_pm)

## What the idea is

Instead of "Testing services in London" (generic PSEO), create pages that match **specific test standards** to verified labs. Example: "ASTM E8 tensile testing labs" → lists labs with that exact certification.

The claim: buyers search by standard, not by city. AI search engines answer "where can I get ASTM E8 testing?" — TSTR wants to be that answer.

## What already exists (don't rebuild)

| Component | Location | Status |
|-----------|----------|--------|
| Standards table | `public.standards` | 100 entries, mix of real codes and made-up slugs |
| Certifications table | `public.certifications` | ~100 records linking listings to standards |
| Standard search page | `/testing/standards/[code].astro` | Working, queries by code |
| Standards index | `/standards/index.astro` | Lists all standards |
| Region-standard PSEO | `/[category]/[standard]/[region]/index.astro` | Generic "in [City]" pages |

## Data audit

**Standards in DB (100 total):**
- Real codes: ASTM E8, ASTM D638, ISO 6892-1, ISO 17025, ISO 10993, SAE J2579, UN ECE R134, ASME Section IX, etc.
- Made-up slugs: H2-SAFETY, NDT-SERVICE, EMBRITTLEMENT, BATTERY-ABUSE, PROPULSION-TESTING

**Certifications linked to listings:** ~100 records
- Most common: ISO/IEC 17025 (multiple listings), SAE J2579, UN ECE R134
- Sources: 80% "backfill" (scraped), 20% "manual" (verified)
- `certificate_url` is null for most — no PDF proof attached

## Assumptions to test

### Assumption 1: "Buyers search by standard code, not by city"

**Test:** Check Google search volume for "ASTM E8 testing lab" vs "tensile testing lab near me"

**Result:** Web search is blocked in sandbox. Cannot verify search volume. 

**Indirect evidence:** The existing `/testing/standards/[code].astro` page exists and was built for this purpose. But no traffic data exists to confirm demand.

**Verdict: UNPROVEN.** The logic is sound (engineers know the standard they need), but no demand data.

### Assumption 2: "AI search bypasses generic directory pages"

**Test:** Check if AI overviews answer "ASTM E8 testing labs"

**Result:** Cannot test — web search blocked, browser needs click-to-allow.

**Verdict: PLAUSIBLE but unproven.** AI search is clearly changing traffic patterns, but the claim that "directories survive exclusively by owning proprietary vertical data" is overstated for a site with zero current traffic.

### Assumption 3: "One verified lab > thousands of unvetted entries"

**Test:** Compare Powertech Labs (verified, 6 certs) vs a random unverified listing

**Result:** Confirmed. Powertech Labs has:
- 6 specific certifications (ISO 17025, ISO 9001, ISO 14001, ISO 45001, SAE J2719, UN ECE R134)
- Real description with technical specifics
- Contact email

vs typical listing:
- 0-1 certifications (mostly backfill, no certificate_url)
- Generic or empty description
- No contact email

**Verdict: CONFIRMED.** This is the strongest argument for the Matrix approach.

## What needs building

### 1. Clean the standards table (P0)
Remove made-up slugs (H2-SAFETY, NDT-SERVICE). Keep only real, searchable codes. A buyer will never search for "EMBRITTLEMENT" — they'll search for "ASTM F519 hydrogen embrittlement."

### 2. Build the Matrix page (P0)
Replace generic `/[category]/[standard]/[region]/` with a **Technical Specification Matrix** page:
- **Input:** Standard code (e.g., ASTM E8)
- **Output:** Table of labs with columns: Lab Name, Accreditation Body, City, Certificate PDF
- **Filter:** By country, by accreditation body
- **JSON-LD:** Structured data for the standard + labs

### 3. Attach certificate PDFs (P1)
The `certificate_url` column exists but is mostly null. Without PDFs, "verified" is just a claim. Powertech Labs has no certificate PDF on TSTR.

### 4. Add search volume tracking (P1)
Cannot optimize what we can't measure. Need to know which standards drive traffic.

## Honest critique

**What's good:**
- The core insight (buyers search by standard) is directionally correct
- The data structure partially exists (standards table, certifications table)
- Powertech Labs proves the concept — specific certs = sellable listing

**What's overstated:**
- "AI search eliminates zero-click traffic" — maybe eventually, but TSTR has bigger problems (zero traffic, zero claims, admin login broken)
- "Directories survive exclusively by proprietary data" — trust is good, but so is being found. If no one visits the site, the best data in the world doesn't matter
- "Charge upfront Verified Supplier Badge fee" — contradicts the free-claim-first strategy you stated

**What's missing:**
- Search volume data (which standards do people actually search for?)
- Competition analysis (who else ranks for "ASTM E8 testing"?)
- Conversion path (lab sees Matrix page → does they claim? does buyer RFQ?)

## Recommendation

Build the Matrix page. It's a real differentiator and the data partially exists. But don't:
- Charge for it yet (free-claim-first still applies)
- Over-invest in AI-search optimization when the site has zero traffic
- Trust the "proprietary data moat" narrative until labs actually claim and populate

**Priority:** After admin login is fixed and claim flow works. The Matrix page is a traffic play — useless if the site is broken.

## Next step

Clean the standards table. Remove made-up slugs, keep only real codes. Then build one Matrix page for ASTM E8 as a test. Measure if it gets indexed and drives traffic.
