# CV/Resume Site on TSTR.directory - Project Specification

## Architecture Decision: Option A (New Route in Existing Frontend)

**Chosen Approach**: Add `/cv` route to existing TSTR Astro SSR frontend
**Rationale**:
- Shared infrastructure (single Cloudflare Pages project, single deploy)
- Reuse existing BaseLayout, email system, verification gates
- Faster time-to-market
- Can split to separate project later if needed

**Subdomain Strategy**: 
- Primary: `cv.tstr.directory` → maps to `/cv` route via Cloudflare Pages custom domain + rewrite rules
- Alternative: `al.tstr.directory` (if preferred by user)

---

## Technical Implementation

### 1. New Page Route
- **Path**: `src/pages/cv.astro`
- **Layout**: Custom minimal layout (not BaseLayout - cleaner editorial style)
- **Styling**: Tailwind with editorial/technical-docs aesthetic
- **Micro-interaction**: Smooth scroll reveal + subtle hover effects on experience cards

### 2. Content Structure (Alber van Zyl)
```
Hero: Name, Title, Value Proposition
Experience:
  - Crescent Meridian (Commodity Brokerage)
  - SA Fuels/Lubricants Distribution
  - Commodities: Coal, Gold, Sulphur, Lithium
  - TSTR Hub (Founder/Operator)
  - Strand Community Card (Community Builder)
Skills:
  - Deal Structuring
  - Partner Due Diligence
  - Commodity Verification
  - Market Intelligence
  - Network Building
Projects:
  - TSTR.directory
  - Crescent Meridian
  - Commodity Deals Portfolio
  - Contact Network
Contact: Low-friction form (interest selection + email)
```

### 3. Job-Seeking Profile System
**Option**: Simple Supabase table `job_applications` with RLS (service_role only)
**Fields**: id, company, role, status, applied_date, notes, source, salary_range, follow_up_date
**Alternative**: Notion/Airtable integration (deferred to Phase 2)

### 4. Contact Form
- Reuse existing `/api/form.ts` endpoint
- New form_type: `cv_contact`
- Interest selection: Consulting, Advisory, Brokerage, Full-time, TSTR Monetization, Other
- Honeypot protection (existing pattern)

### 5. Cloudflare Pages Subdomain Setup
1. Add custom domain `cv.tstr.directory` in Cloudflare Pages dashboard
2. Configure DNS: CNAME `cv` → `<project>.pages.dev`
3. Use Cloudflare Workers rewrite rule or Bulk Redirects to map `cv.tstr.directory/*` → `tstr.directory/cv*`
4. Or: Use separate Pages project with same repo, different build output (Option B fallback)

---

## Verification Gates
- Must pass `npm run lint` (Prettier on changed files)
- Must pass `npm run verify` (security scan on changed files)
- No secrets in client bundle
- RLS on any new DB tables

---

## Design References
- Making Software (makingsw.com) - clean technical docs style
- Sen Zheng (senzheng.com) - editorial, minimal
- One memorable micro-interaction: Experience card hover reveal + smooth scroll progress indicator

---

## Timeline
- **Week 1** (Now): Spec + Content + Build CV page
- **Week 2**: Deploy + Subdomain config + Contact form
- **Week 3**: Job-seeking profile table + tracking UI
- **Week 4**: Polish, micro-interaction, Lighthouse audit, launch
