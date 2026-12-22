// scripts/generate-tier-a-content.ts
// Tier A content pipeline: generates 5 "best X lab" listicles + 3 comparison articles
// Run with: npx tsx scripts/generate-tier-a-content.ts

import { createClient } from '@supabase/supabase-js';
import { marked } from 'marked';

const SUPABASE_URL = 'https://haimjeaetrsaauitrhfy.supabase.co';
// Service role key must be provided via env var
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_SERVICE_ROLE_KEY) {
  console.error('SUPABASE_SERVICE_ROLE_KEY env var required');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const SITE = 'https://tstr.directory';

// Tier A Articles: 5 "Best X Lab" listicles (one per top sector) + 3 comparison articles
const TIER_A_ARTICLES = [
  // --- 5 "Best X Testing Lab" Listicles ---
  {
    slug: 'best-hydrogen-testing-labs',
    title: 'Best Hydrogen Testing Labs in 2025: ISO 19880-3 & 700 Bar Certified Facilities',
    excerpt:
      'Compare the top hydrogen infrastructure testing laboratories worldwide. Verified capabilities for ISO 19880-3, SAE J2601, and cryogenic hydrogen testing at 350/700 bar.',
    category: 'Guide',
    author: 'TSTR Editorial',
    reading_time_mins: 8,
    meta_title: 'Best Hydrogen Testing Labs 2025 | ISO 19880-3 & 700 Bar Certified | TSTR',
    meta_description:
      'Find verified hydrogen testing labs for ISO 19880-3, SAE J2601, and 700 bar certification. Compare capabilities, accreditations, and locations on TSTR.directory.',
    canonical_url: `${SITE}/blog/best-hydrogen-testing-labs`,
    related_listings: [] as string[], // Will be populated from DB
    body: ``, // Will be generated
  },
  {
    slug: 'best-biopharma-testing-labs',
    title: 'Best Biopharma Testing Labs 2025: GMP, USP <797>, & ICH Stability Certified',
    excerpt:
      'Leading laboratories for biopharmaceutical testing including sterility, endotoxin, particulate matter, and ICH stability studies. GMP/GLP compliant facilities compared.',
    category: 'Guide',
    author: 'TSTR Editorial',
    reading_time_mins: 8,
    meta_title: 'Best Biopharma Testing Labs 2025 | GMP & USP <797> Certified | TSTR',
    meta_description:
      'Compare top biopharma testing labs for sterility, endotoxin, USP <797>, and ICH stability. Verified GMP/GLP accreditations on TSTR.directory.',
    canonical_url: `${SITE}/blog/best-biopharma-testing-labs`,
    related_listings: [] as string[],
    body: ``,
  },
  {
    slug: 'best-ndt-testing-labs',
    title: 'Best NDT Testing Labs 2025: UT, RT, MT, PT & ET Certified Specialists',
    excerpt:
      'Top non-destructive testing laboratories for ultrasonic, radiographic, magnetic particle, penetrant, and eddy current testing. ASNT Level III and ISO 9712 certified.',
    category: 'Guide',
    author: 'TSTR Editorial',
    reading_time_mins: 7,
    meta_title: 'Best NDT Testing Labs 2025 | UT, RT, MT, PT, ET Certified | TSTR',
    meta_description:
      'Find verified NDT labs for ultrasonic, radiographic, magnetic particle, and eddy current testing. ASNT and ISO 9712 certified facilities on TSTR.directory.',
    canonical_url: `${SITE}/blog/best-ndt-testing-labs`,
    related_listings: [] as string[],
    body: ``,
  },
  {
    slug: 'best-environmental-testing-labs',
    title: 'Best Environmental Testing Labs 2025: Water, Air, Soil & Waste Analysis',
    excerpt:
      'Accredited environmental laboratories for drinking water, wastewater, air emissions, soil contamination, and hazardous waste analysis. EPA and ISO 17025 certified.',
    category: 'Guide',
    author: 'TSTR Editorial',
    reading_time_mins: 7,
    meta_title: 'Best Environmental Testing Labs 2025 | EPA & ISO 17025 Certified | TSTR',
    meta_description:
      'Compare top environmental testing labs for water, air, soil, and waste analysis. EPA methods and ISO 17025 accredited facilities on TSTR.directory.',
    canonical_url: `${SITE}/blog/best-environmental-testing-labs`,
    related_listings: [] as string[],
    body: ``,
  },
  {
    slug: 'best-materials-testing-labs',
    title: 'Best Materials Testing Labs 2025: Metals, Polymers, Composites & Failure Analysis',
    excerpt:
      'Leading metallurgical and materials testing laboratories for tensile, hardness, fatigue, corrosion, and failure analysis. NADCAP, ISO 17025, and ASTM accredited.',
    category: 'Guide',
    author: 'TSTR Editorial',
    reading_time_mins: 8,
    meta_title: 'Best Materials Testing Labs 2025 | NADCAP & ISO 17025 Certified | TSTR',
    meta_description:
      'Find verified materials testing labs for metals, polymers, composites, and failure analysis. NADCAP and ISO 17025 accredited on TSTR.directory.',
    canonical_url: `${SITE}/blog/best-materials-testing-labs`,
    related_listings: [] as string[],
    body: ``,
  },

  // --- 3 Comparison Articles ---
  {
    slug: 'iso-17025-vs-astm-certification-hydrogen-testing',
    title: 'ISO/IEC 17025 vs ASTM Certification for Hydrogen Testing: What Buyers Need to Know',
    excerpt:
      'Understanding the difference between laboratory accreditation (ISO 17025) and test method standards (ASTM) when sourcing hydrogen infrastructure testing.',
    category: 'Accreditation',
    author: 'TSTR Editorial',
    reading_time_mins: 6,
    meta_title: 'ISO 17025 vs ASTM for Hydrogen Testing | Accreditation Guide | TSTR',
    meta_description:
      'ISO 17025 accreditation vs ASTM test standards for hydrogen testing. What each covers, why both matter, and how to verify lab credentials on TSTR.directory.',
    canonical_url: `${SITE}/blog/iso-17025-vs-astm-certification-hydrogen-testing`,
    related_listings: [] as string[],
    body: ``,
  },
  {
    slug: 'large-vs-niche-labs-testing-procurement',
    title: 'Large vs Niche Testing Labs: When to Choose Tier-1 vs Specialist Providers',
    excerpt:
      'Decision framework for buyers: global Tier-1 laboratories vs niche specialists. Coverage, capacity, cost, and technical depth trade-offs explained.',
    category: 'Guide',
    author: 'TSTR Editorial',
    reading_time_mins: 5,
    meta_title: 'Large vs Niche Testing Labs | Procurement Decision Guide | TSTR',
    meta_description:
      'Compare Tier-1 global labs vs niche specialists for testing procurement. Capacity, expertise, cost, and 3:2 mix recommendation on TSTR.directory.',
    canonical_url: `${SITE}/blog/large-vs-niche-labs-testing-procurement`,
    related_listings: [] as string[],
    body: ``,
  },
  {
    slug: 'hydrogen-testing-standards-comparison-iso-19880-sae-j2601',
    title: 'Hydrogen Testing Standards Compared: ISO 19880-3 vs SAE J2601 vs ISO 14687',
    excerpt:
      'Technical comparison of the three pillars of hydrogen infrastructure testing: component certification (ISO 19880-3), refueling protocols (SAE J2601), and fuel quality (ISO 14687).',
    category: 'Industry Trends',
    author: 'TSTR Editorial',
    reading_time_mins: 7,
    meta_title:
      'Hydrogen Testing Standards Comparison | ISO 19880-3 vs SAE J2601 vs ISO 14687 | TSTR',
    meta_description:
      'Compare ISO 19880-3, SAE J2601, and ISO 14687 for hydrogen testing. Component, refueling, and fuel quality standards explained on TSTR.directory.',
    canonical_url: `${SITE}/blog/hydrogen-testing-standards-comparison-iso-19880-sae-j2601`,
    related_listings: [] as string[],
    body: ``,
  },
];

// Sector-to-category mapping for fetching relevant listings
const SECTOR_CATEGORIES = {
  'best-hydrogen-testing-labs': [
    'hydrogen',
    'hydrogen-infrastructure',
    'hydrogen-embrittlement',
    'hydrogen-purity',
  ],
  'best-biopharma-testing-labs': ['biopharma', 'life-sciences', 'pharmaceutical', 'sterility'],
  'best-ndt-testing-labs': ['ndt', 'non-destructive', 'ultrasonic', 'radiographic'],
  'best-environmental-testing-labs': ['environmental', 'water', 'air', 'soil', 'waste'],
  'best-materials-testing-labs': ['materials', 'metallurgy', 'metals', 'composites', 'polymers'],
};

// Generate listicle body content from listing data
function generateListicleBody(article: (typeof TIER_A_ARTICLES)[0], listings: any[]): string {
  const sectorName = article.title.match(/Best (.+?) Labs/)?.[1] || 'Testing';
  const topListings = listings.slice(0, 10); // Top 10 labs

  let body = `# ${article.title}\n\n`;
  body += `${article.excerpt}\n\n`;
  body += `> **Last updated:** ${new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}\n\n`;

  body += `## How We Selected These Labs\n\n`;
  body += `This list is derived from TSTR.directory's verified laboratory database. Labs are ranked by:\n\n`;
  body += `1. **Verified accreditations** — ISO/IEC 17025, NADCAP, sector-specific certifications\n`;
  body += `2. **Technical capabilities** — Matching standards to your testing requirements\n`;
  body += `3. **Geographic coverage** — Global reach with local presence\n`;
  body += `4. **Trust Score** — Proprietary metric combining verification, responsiveness, and buyer feedback\n\n`;

  body += `> **Tip:** Use the [RFQ tool](${SITE}/submit) to send one request to multiple qualified labs simultaneously.\n\n`;

  body += `## Top ${sectorName} Testing Laboratories\n\n`;

  topListings.forEach((lab, index) => {
    const rank = index + 1;
    const capabilities = lab.listing_capabilities?.length || 0;
    const certs = lab.certifications?.length || 0;
    const verified = lab.verified ? '✅ Verified' : '';
    const featured = lab.featured ? '⭐ Featured' : '';
    const badges = [verified, featured].filter(Boolean).join(' | ');

    body += `### ${rank}. ${lab.business_name} ${badges ? `(${badges})` : ''}\n\n`;

    if (lab.description) {
      body += `${lab.description.substring(0, 200)}${lab.description.length > 200 ? '...' : ''}\n\n`;
    }

    body += `**Location:** ${lab.address || lab.region || 'Global'}\n\n`;

    if (capabilities > 0) {
      body += `**Standards Covered:** ${capabilities} accredited test standards\n\n`;
    }

    if (certs > 0) {
      body += `**Certifications:** ${certs} active certifications\n\n`;
    }

    if (lab.website) {
      body += `**Website:** [${lab.website}](${lab.website})\n\n`;
    }

    body += `[View Full Profile & Capabilities](${SITE}/company/${lab.slug}) — [Request Quote](${SITE}/submit?lab=${lab.id})\n\n`;
    body += `---\n\n`;
  });

  body += `## Next Steps\n\n`;
  body += `1. **Compare capabilities** — Use the [Technical Comparison Matrix](${SITE}/${article.slug.replace('best-', '').replace('-testing-labs', '-testing')}) for side-by-side standard coverage\n`;
  body += `2. **Submit RFQ** — Get quotes from 3+ labs in one request via our [buyer intake form](${SITE}/submit)\n`;
  body += `3. **Verify accreditations** — Each lab profile links to live accreditation scopes\n\n`;

  body += `## Related Resources\n\n`;
  body += `- [${sectorName} Testing Hub](${SITE}/${article.slug.replace('best-', '').replace('-testing-labs', '-testing')}) — Full sector directory\n`;
  body += `- [Standards Explained](${SITE}/standards) — What each accreditation covers\n`;
  body += `- [Testing Procurement Guide](${SITE}/blog/large-vs-niche-labs-testing-procurement) — Large vs niche lab decision framework\n\n`;

  body += `---\n\n`;
  body += `*Data sourced from TSTR.directory verified laboratory listings. Accreditation status subject to change; always verify current scope with the laboratory directly.*\n`;

  return body;
}

// Generate comparison article body
function generateComparisonBody(article: (typeof TIER_A_ARTICLES)[0]): string {
  const bodies: Record<string, string> = {
    'iso-17025-vs-astm-certification-hydrogen-testing': `# ISO/IEC 17025 vs ASTM Certification for Hydrogen Testing: What Buyers Need to Know

${TIER_A_ARTICLES.find((a) => a.slug === 'iso-17025-vs-astm-certification-hydrogen-testing')?.excerpt}

> **Quick Answer:** ISO/IEC 17025 accredits the **laboratory's competence** to produce valid results. ASTM standards define the **test methods** the lab runs. You need both.

---

## The Core Distinction

| Aspect | ISO/IEC 17025 | ASTM Standards (e.g., ASTM G142, E1681) |
|--------|---------------|------------------------------------------|
| **What it certifies** | The lab's quality management system & technical competence | The specific test method/procedure |
| **Scope** | Entire laboratory operation | Individual test method |
| **Issued by** | Accreditation body (A2LA, UKAS, DAkkS, etc.) | ASTM International (consensus standards body) |
| **Validity** | Reassessed every 12-24 months | Updated on revision cycle (years) |
| **Your verification** | Check accreditation scope on accreditation body website | Confirm lab lists the specific ASTM method in capabilities |

---

## Why This Matters for Hydrogen Testing

Hydrogen infrastructure testing involves unique hazards (700 bar pressure, -253°C cryogenics, embrittlement). A lab may:

1. **Hold ISO 17025** but **not** be accredited for *hydrogen-specific* methods (ISO 19880-3, SAE J2601, ASTM G142)
2. **Run ASTM methods** but **without** ISO 17025 accreditation — results may not be accepted by regulators or insurers
3. **Hold both** — the gold standard for procurement

### The Accreditation Scope Trap
An ISO 17025 certificate lists **specific tests** the lab is accredited for. A lab accredited for "tensile testing (ASTM E8)" is **not** automatically accredited for "hydrogen embrittlement testing (ASTM G142)."

**Always verify the scope.** On TSTR.directory, each lab profile shows accredited standards with direct links to the accreditation body's public scope.

---

## Decision Checklist for Buyers

- [ ] Does the lab hold **current ISO/IEC 17025 accreditation**?
- [ ] Does the accreditation **scope include** the specific hydrogen standard you need (ISO 19880-3, SAE J2601, ASTM G142, ISO 11114)?
- [ ] Is the accreditation body a **signatory to ILAC MRA** (international recognition)?
- [ ] Does the lab have **recent proficiency testing** (PT) results for that method?
- [ ] Can they provide **measurement uncertainty budgets** for the test?

---

## TSTR.directory Verification Layer

Every lab on TSTR.directory shows:
- ✅ Accreditation body & certificate number
- ✅ Accredited standards (linked to live scope)
- ✅ Verification status & date
- ✅ Trust Score (combines verification, responsiveness, buyer feedback)

[Start your hydrogen lab search →](${SITE}/hydrogen-testing)

---

## Summary

| If you need... | Require... |
|----------------|------------|
| Regulatory/insurer acceptance | ISO 17025 **with the specific method in scope** |
| Technical validity of results | Lab runs the **correct ASTM/ISO method** |
| Both | **ISO 17025 accredited for that ASTM/ISO method** |

Don't assume one implies the other. Verify both on the lab's TSTR.directory profile.`,

    'large-vs-niche-labs-testing-procurement': `# Large vs Niche Testing Labs: When to Choose Tier-1 vs Specialist Providers

${TIER_A_ARTICLES.find((a) => a.slug === 'large-vs-niche-labs-testing-procurement')?.excerpt}

> **TSTR Recommendation:** A **3:2 mix** — three large labs for capacity/coverage, two niche specialists for technical depth.

---

## The Trade-off Matrix

| Factor | Large / Tier-1 Labs (TÜV, SGS, Element, Intertek, Bureau Veritas) | Niche / Specialist Labs |
|--------|-------------------------------------------------------------------|-------------------------|
| **Geographic coverage** | Global (50+ countries) | Regional or single-site |
| **Standard breadth** | 100s of accredited methods | Deep in 10-30 methods |
| **Capacity/throughput** | High (multiple shifts, redundancy) | Limited (specialist equipment) |
| **Cost** | Premium rates | Often competitive for specialty |
| **Turnaround (routine)** | Fast (standardized workflows) | Variable (custom setups) |
| **Turnaround (novel/complex)** | May queue behind routine work | Often faster (dedicated focus) |
| **Regulatory familiarity** | All major jurisdictions | Deep in specific sectors |
| **Account management** | Dedicated key account teams | Direct technical access |

---

## When to Choose Large Labs

✅ **Multi-site/multi-region programs** — single contract, global coverage  
✅ **High-volume routine testing** — thousands of samples/year  
✅ **Broad standard portfolio** — need 20+ different test methods  
✅ **Regulatory submissions across jurisdictions** — FDA, EMA, CE, SASO, etc.  
✅ **Single-point accountability** — one vendor, one contract, one invoice  

---

## When to Choose Niche Specialists

✅ **Cutting-edge / novel methods** — e.g., hydrogen embrittlement at 700 bar, additive manufacturing powder characterization  
✅ **Deep technical consultation needed** — R&D support, failure analysis root cause  
✅ **Regulatory edge cases** — orphan drugs, novel medical devices, first-of-kind hydrogen stations  
✅ **Cost-sensitive specialty work** — niche labs often beat Tier-1 pricing for their core methods  
✅ **Direct scientist-to-scientist access** — no account manager filter  

---

## The 3:2 Procurement Strategy

TSTR's RFQ engine enforces a **3 large + 2 niche** shortlist by default. Here's why:

| Slot | Lab Type | Purpose |
|------|----------|---------|
| 1-3 | Large / Tier-1 | Capacity baseline, geographic coverage, regulatory breadth |
| 4-5 | Niche / Specialist | Technical depth, novel methods, competitive tension |

**Result:** You get breadth *and* depth, with price tension across both tiers.

### Example: Hydrogen Infrastructure Program
| Rank | Lab | Tier | Role |
|------|-----|------|------|
| 1 | TÜV SÜD | Large | Global coverage, ISO 19880-3 scope, multi-site |
| 2 | Element | Large | NADCAP metals, global labs, high throughput |
| 3 | SGS | Large | Broad ISO 17025 scope, emerging markets |
| 4 | **Powertech Labs** | **Niche** | **700 bar blast testing, cryogenic H2, unique rig** |
| 5 | **WHA International** | **Niche** | **Oxygen/hydrogen compatibility, fire risk, NASA heritage** |

---

## How TSTR.directory Implements This

1. **Lab Size Tier** — Every listing tagged: \`large\`, \`small\`, or \`niche\`
2. **RFQ Auto-Shortlist** — Enforces 3:2 mix by default (adjustable)
3. **Capability Matrix** — Side-by-side standard coverage comparison
4. **Trust Score** — Weights verification, responsiveness, buyer outcomes

[Try the RFQ tool with 3:2 mix →](${SITE}/submit)

---

## Decision Framework

| Your Situation | Recommended Mix |
|----------------|-----------------|
| First-time buyer, unknown scope | 3 Large / 2 Niche (default) |
| Known novel method required | 2 Large / 3 Niche |
| High-volume routine only | 4 Large / 1 Niche |
| Single-country, single-standard | 2 Large / 3 Niche (local specialists win) |
| Regulatory submission critical | 4 Large / 1 Niche (audit trail priority) |

---

## Summary

Don't default to big names. Don't default to specialists. **Mix deliberately.**

The 3:2 rule gives you:
- **Coverage** (large labs)
- **Depth** (niche labs)  
- **Leverage** (competitive tension)
- **Resilience** (no single point of failure)

[Build your 3:2 shortlist now →](${SITE}/submit)`,

    'hydrogen-testing-standards-comparison-iso-19880-sae-j2601': `# Hydrogen Testing Standards Compared: ISO 19880-3 vs SAE J2601 vs ISO 14687

${TIER_A_ARTICLES.find((a) => a.slug === 'hydrogen-testing-standards-comparison-iso-19880-sae-j2601')?.excerpt}

> **One-sentence summary:** ISO 19880-3 certifies **components**, SAE J2601 governs **refueling protocols**, ISO 14687 defines **fuel quality**. A hydrogen station needs all three.

---

## The Three Pillars

| Standard | Full Title | Domain | What It Covers | Typical Applicant |
|----------|------------|--------|----------------|-------------------|
| **ISO 19880-3** | Gaseous hydrogen — Fuelling stations — Part 3: Valves | **Component certification** | Design, manufacturing, testing of valves, fittings, breakaway couplings for 350/700 bar | Valve OEMs, station integrators |
| **SAE J2601** | Fueling Protocols for Light Duty Gaseous Hydrogen Surface Vehicles | **Refueling protocol** | Pressure ramp rates, temperature limits, communication (IR/MC), fill termination logic | Station OEMs, vehicle OEMs, network operators |
| **ISO 14687** | Hydrogen fuel quality — Product specification | **Fuel quality** | Purity grades (A-G), contaminant limits (H₂O, O₂, N₂, Ar, He, particulates, organics, sulfur) | Hydrogen producers, suppliers, station operators |

---

## Detailed Comparison

### ISO 19880-3: Component Certification
- **Scope:** Valves, fittings, breakaway couplings, hoses, nozzles
- **Pressure classes:** 350 bar (H35), 700 bar (H70)
- **Key tests:** Hydrostatic burst, cyclic pressure endurance, leakage, operational torque, temperature cycling (-40°C to +85°C)
- **Certification type:** Type testing + production surveillance
- **Accreditation:** ISO 17025 lab + notified body (for PED/ATEX markets)

### SAE J2601: Refueling Protocol
- **Scope:** Vehicle-to-station communication & fill control logic
- **Key parameters:** 
  - Pressure ramp rate (≤ 10 MPa/s for H70)
  - Pre-cooling temperature (Tₚᵣₑ = -40°C ± 5°C for H70)
  - Average pressure ramp rate (APRR) control
  - Communication: Infrared (IR) or MC (MC-Formula)
- **Vehicle classes:** Class A (350 bar), Class B (700 bar)
- **Certification type:** Protocol compliance verification (vehicle + station)

### ISO 14687: Fuel Quality
- **Grades:** 
  - Grade A (industrial) → Grade D (fuel cell, 99.97% H₂)
  - Grade E/F/G for specific applications
- **Critical contaminants (Grade D):**
  - Water: ≤ 5 μmol/mol
  - Total hydrocarbons: ≤ 2 μmol/mol
  - Oxygen: ≤ 5 μmol/mol
  - Particulates: ≤ 1 mg/kg
  - Sulfur: ≤ 0.004 μmol/mol
- **Testing methods:** GC-MS, FTIR, dew point, particle counters
- **Certification:** Producer certificate of analysis + periodic ISO 17025 verification

---

## How They Interlock

\`\`\`mermaid
graph LR
    A[Hydrogen Producer] -->|ISO 14687 Grade D| B[Tube Trailer / Pipeline]
    B --> C[Station Storage]
    C -->|SAE J2601 Protocol| D[Dispenser]
    D -->|ISO 19880-3 Valves| E[Vehicle Tank]
    E --> F[Fuel Cell]
\`\`\`

**Failure at any link breaks the chain:**
- Bad fuel (ISO 14687) → Fuel cell degradation
- Bad protocol (SAE J2601) → Overpressure / underfill / thermal damage
- Bad valve (ISO 19880-3) → Leak / rupture at 700 bar

---

## Lab Capability Matrix

| Lab Type | ISO 19880-3 | SAE J2601 | ISO 14687 |
|----------|-------------|-----------|-----------|
| **Component Test Lab** (valves, fittings) | ✅ Primary | ❌ | ❌ |
| **Refueling Protocol Lab** (dispenser + vehicle) | ❌ | ✅ Primary | ❌ |
| **Fuel Quality Lab** (analytical chemistry) | ❌ | ❌ | ✅ Primary |
| **Full-Service H₂ Lab** (rare) | ✅ | ✅ | ✅ |

**Most labs specialize.** TSTR.directory's [Hydrogen Testing Hub](${SITE}/hydrogen-testing) lets you filter by standard.

---

## Procurement Checklist

| If you are... | You need labs for... |
|---------------|---------------------|
| Valve/fitting manufacturer | ISO 19880-3 type testing + production surveillance |
| Station OEM / integrator | ISO 19880-3 (components) + SAE J2601 (protocol validation) |
| Network operator (Shell, Air Liquide, etc.) | All three + ongoing fuel quality monitoring |
| Vehicle OEM (Toyota, Hyundai, Daimler) | SAE J2601 (vehicle side) + ISO 14687 (fuel spec for warranty) |
| Hydrogen producer | ISO 14687 (batch release) + ISO 17025 lab for contaminants |

---

## TSTR.directory Advantage

1. **Standard-aware search** — Filter labs by ISO 19880-3, SAE J2601, ISO 14687
2. **Capability matrix** — Side-by-side comparison of which lab covers which standard
3. **Verified scope** — Accreditation links go to live accreditation body records
4. **3:2 RFQ mix** — Auto-includes niche specialists (e.g., Powertech for 700 bar blast, WHA for compatibility)

[Compare hydrogen labs by standard →](${SITE}/hydrogen-testing)

---

## Summary

| Standard | Question It Answers |
|----------|---------------------|
| ISO 19880-3 | "Will this valve survive 700 bar cycles for 20 years?" |
| SAE J2601 | "Will this station fill this vehicle safely in 3-5 minutes?" |
| ISO 14687 | "Will this hydrogen destroy the fuel cell?" |

**All three are non-negotiable for a functioning hydrogen network.** Start your lab search by standard on TSTR.directory.`,
  };

  return bodies[article.slug] || article.body;
}

// Main execution
async function main() {
  console.log('🚀 Starting Tier A content generation...\n');

  // Fetch listings for each sector
  for (const article of TIER_A_ARTICLES) {
    if (article.slug.startsWith('best-') && article.slug.endsWith('-testing-labs')) {
      const sectorKey = article.slug;
      const categorySlugs = SECTOR_CATEGORIES[sectorKey as keyof typeof SECTOR_CATEGORIES] || [];

      if (categorySlugs.length > 0) {
        console.log(`📥 Fetching listings for ${article.title}...`);

        // Get category IDs from slugs
        const { data: categories } = await supabase
          .from('categories')
          .select('id, slug')
          .in('slug', categorySlugs);

        if (categories && categories.length > 0) {
          const categoryIds = categories.map((c) => c.id);

          // Fetch listings in these categories with capabilities
          const { data: listings } = await supabase
            .from('listings')
            .select(
              `
              id, business_name, slug, description, address, region, website,
              verified, featured, certifications,
              listing_capabilities!inner (standard_id)
            `
            )
            .in('category_id', categoryIds)
            .eq('status', 'active')
            .order('priority_rank', { ascending: true })
            .limit(20);

          if (listings && listings.length > 0) {
            article.related_listings = listings.map((l) => l.id);
            article.body = generateListicleBody(article, listings);
            console.log(`   ✅ Found ${listings.length} listings, generated article`);
          } else {
            console.log(`   ⚠️ No listings found, using template`);
            article.body = generateListicleBody(article, []);
          }
        }
      }
    } else {
      // Comparison articles - static content
      article.body = generateComparisonBody(article);
      console.log(`✍️ Generated comparison article: ${article.title}`);
    }
  }

  // Insert into blog_posts table
  console.log('\n💾 Inserting articles into blog_posts table...\n');

  for (const article of TIER_A_ARTICLES) {
    const { data, error } = await supabase.from('blog_posts').upsert(
      {
        slug: article.slug,
        title: article.title,
        excerpt: article.excerpt,
        body: article.body,
        category: article.category,
        author: article.author,
        reading_time_mins: article.reading_time_mins,
        meta_title: article.meta_title,
        meta_description: article.meta_description,
        canonical_url: article.canonical_url,
        related_listings: article.related_listings,
        is_published: false, // Draft by default - Al reviews before publish
        published_at: new Date().toISOString(),
      },
      { onConflict: 'slug' }
    );

    if (error) {
      console.error(`❌ Failed to insert ${article.slug}:`, error.message);
    } else {
      console.log(`✅ Inserted: ${article.title} (${article.slug})`);
    }
  }

  console.log('\n✨ Tier A content generation complete!');
  console.log('\nNext steps:');
  console.log('1. Review draft articles at /admin/blog or via Supabase dashboard');
  console.log('2. Set is_published=true when ready to publish');
  console.log('3. Run npm run build to regenerate sitemap & llms.txt');
  console.log('4. Deploy to Cloudflare Pages');
}

main().catch(console.error);
