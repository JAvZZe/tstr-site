# TSTR.directory → tstrhub.com Migration Plan

**Status**: DRAFT — awaiting approval  
**Created**: 2026-12-22  
**Author**: tstr-hub_pm  

---

## Executive Summary

Migrate the live TSTR.directory application from `tstr.directory` (primary) + `testersourcing.help` (marketing) to `tstrhub.com` as the new primary domain. The migration must preserve SEO, maintain zero-downtime deployment, and update all hardcoded domain references across the codebase and external services.

**Current State:**
- Primary: `tstr.directory` (Cloudflare Pages custom domain, proxied)
- Marketing: `testersourcing.help` (Cloudflare Pages custom domain, proxied)
- Pages.dev: `tstr-hub.pages.dev` (working)
- New domain: `tstrhub.com` (registered on Cloudflare, no DNS yet)

**Target State:**
- Primary: `tstrhub.com` (Cloudflare Pages custom domain)
- Legacy redirects: `tstr.directory` → `tstrhub.com` (301)
- Marketing: `testersourcing.help` → `tstrhub.com` (301) or keep as alias
- All internal references updated to `tstrhub.com`

---

## Phase 1: Infrastructure Setup (Day 1)

### 1.1 Add tstrhub.com to Cloudflare Pages
- [ ] In Cloudflare Dashboard → Pages → Project `tstr-hub` → Custom domains → Add `tstrhub.com`
- [ ] Verify Cloudflare automatically creates DNS records (CNAME to `tstr-hub.pages.dev` or A/AAAA via proxy)
- [ ] Wait for SSL certificate provisioning (usually <5 min on Cloudflare)

### 1.2 Configure DNS for tstrhub.com
- [ ] Ensure Cloudflare Nameservers are active for `tstrhub.com` (already registered on CF)
- [ ] Verify DNS propagation: `dig tstrhub.com CNAME +short` → should show Pages target
- [ ] Test HTTPS: `curl -sI https://tstrhub.com` → HTTP 200

### 1.3 Verify Pages Build Configuration
- [ ] Confirm `wrangler.jsonc` has correct `main` entry: `./dist/_worker.js/index.js`
- [ ] Confirm `astro.config.mjs` routes exclude strategy is correct for new domain
- [ ] Verify `_headers` file works with new domain (no domain-specific rules)

---

## Phase 2: Codebase Updates (Day 1-2)

### 2.1 Create Environment Variable for Base URL
**File**: `web/tstr-frontend/.env.example` (add)
```bash
# Base URL for canonical links, sitemaps, emails, etc.
# Set in Cloudflare Pages Environment Variables
PUBLIC_BASE_URL=https://tstrhub.com
```

**Files to update** (replace hardcoded `https://tstr.directory` with `import.meta.env.PUBLIC_BASE_URL`):

| File | Lines | Type |
|------|-------|------|
| `src/layouts/BaseLayout.astro` | 1 | og:image |
| `src/pages/index.astro` | 2 | JSON-LD @id, url |
| `src/pages/[category]/index.astro` | 2 | JSON-LD url |
| `src/pages/[category]/[region]/index.astro` | 2 | JSON-LD url |
| `src/pages/[category]/[standard]/[region]/index.astro` | 2 | JSON-LD url |
| `src/pages/company/[slug].astro` | 2 | JSON-LD url, sameAs |
| `src/pages/listing/[slug].astro` | 4 | JSON-LD @id, url, mailto |
| `src/pages/standards/index.astro` | 2 | JSON-LD url |
| `src/pages/standards/[slug].astro` | 1 | JSON-LD url |
| `src/pages/standards/iso-19880-3.astro` | 1 | canonical |
| `src/pages/standards/iso-11114-4.astro` | 1 | canonical |
| `src/pages/standards/iso-19880-5.astro` | 1 | canonical |
| `src/pages/testing/[industry]/[slug].astro` | 1 | JSON-LD url |
| `src/pages/cv.astro` | 4 | url, og:image, links |
| `src/pages/login.astro` | 1 | JSON-LD url |
| `src/pages/signup.astro` | 1 | JSON-LD url |
| `src/pages/privacy.astro` | 3 | Links |
| `src/pages/terms.astro` | 3 | Links |
| `src/pages/admin/login.astro` | 1 | Placeholder |
| `src/pages/sitemap.xml.ts` | 1 | baseUrl constant |
| `src/lib/email.ts` | 11+ | All email templates (links, from address) |
| `src/lib/indexnow.ts` | 2 | API endpoint, baseUrl |
| `src/lib/contacts.ts` | 7 | Email addresses |

**Total**: ~25 files, ~50 occurrences

### 2.2 Update Email From Address
**File**: `src/lib/email.ts`
- Change default: `noreply@tstr.directory` → `noreply@tstrhub.com`
- Update all `sales@tstr.directory` → `sales@tstrhub.com`
- Update all `support@tstr.directory` → `support@tstrhub.com`
- Update all `admin@tstr.directory` → `admin@tstrhub.com`

### 2.3 Update Supabase Auth Configuration
**Action Required in Supabase Dashboard** (https://supabase.com/dashboard/project/haimjeaetrsaauitrhfy/auth/settings):
- [ ] Site URL: `https://tstr.directory` → `https://tstrhub.com`
- [ ] Redirect URLs: Add `https://tstrhub.com/**` (wildcard)
- [ ] Remove old `tstr.directory` redirect URLs after verification

### 2.4 Update External Services

| Service | Setting | Old Value | New Value |
|---------|---------|-----------|-----------|
| **Resend** | Verified Domain | `tstr.directory` | `tstrhub.com` (verify in Resend dashboard) |
| **PostHog** | Allowed Domains | `tstr.directory` | `tstrhub.com` (Project Settings → Data Management) |
| **IndexNow** | API Key Domain | `tstr.directory` | `tstrhub.com` (if using domain-scoped key) |
| **Google AdSense** | Site URL | `tstr.directory` | `tstrhub.com` (AdSense dashboard) |
| **Cloudflare Web Analytics** | Site | `tstr.directory` | `tstrhub.com` (Analytics dashboard) |

---

## Phase 3: SEO & Redirects (Day 2)

### 3.1 Implement 301 Redirects from tstr.directory
**Option A: Cloudflare Pages Redirects (Recommended)**
- [ ] In Pages project → Custom domains → `tstr.directory` → Enable "Redirect to `tstrhub.com`"
- [ ] This creates automatic 301 for all paths

**Option B: Cloudflare Bulk Redirects (if Option A not available)**
- [ ] Create Bulk Redirect in Cloudflare Rules → URL Redirects
- [ ] Source: `tstr.directory/*` → Target: `https://tstrhub.com/*` (301)

**Option C: Worker Middleware (fallback)**
- [ ] Add redirect logic in `src/middleware.ts` for `tstr.directory` host

### 3.2 Handle testersourcing.help
- [ ] Decision: Redirect to `tstrhub.com` (301) OR keep as alias with canonical pointing to `tstrhub.com`
- [ ] If redirect: Same as 3.1
- [ ] If alias: Add as second custom domain in Pages, set canonical in HTML

### 3.3 Update Sitemap & Robots
- [ ] Sitemap automatically uses `PUBLIC_BASE_URL` after 2.1
- [ ] Create `public/robots.txt` with new domain:
```
User-agent: *
Allow: /

Sitemap: https://tstrhub.com/sitemap.xml
```

### 3.4 Canonical URLs
- [ ] All pages use `PUBLIC_BASE_URL` for canonical (after 2.1)
- [ ] Verify no duplicate canonicals exist

---

## Phase 4: Verification & Testing (Day 2-3)

### 4.1 Pre-Deploy Verification
- [ ] `cd web/tstr-frontend && npm run lint` → PASS
- [ ] `cd web/tstr-frontend && npm run verify` → PASS
- [ ] `cd web/tstr-frontend && npm run build` → PASS (check bundle size < 3MB)
- [ ] Local preview: `npm run preview` → Test all pages render with new domain

### 4.2 Deploy to Staging (Pages.dev)
- [ ] Push to `main` branch (or create PR for preview deployment)
- [ ] Test `https://tstr-hub.pages.dev` with new domain references
- [ ] Verify all JSON-LD structured data uses `tstrhub.com`
- [ ] Verify emails would send from `noreply@tstrhub.com`

### 4.3 Live Verification on tstrhub.com
- [ ] Deploy to production (push to main)
- [ ] Test `https://tstrhub.com` → HTTP 200, correct content
- [ ] Test `https://tstr.directory` → 301 redirect to `tstrhub.com`
- [ ] Test `https://testersourcing.help` → 301 redirect to `tstrhub.com`
- [ ] Verify SSL certificate on `tstrhub.com`
- [ ] Test Supabase auth flow (login/signup/claim) on new domain
- [ ] Test email sending (claim verification, draft resume) from new domain
- [ ] Test IndexNow ping from new domain
- [ ] Verify PostHog tracking on new domain

### 4.4 SEO Verification
- [ ] Google Search Console: Add `tstrhub.com` property
- [ ] Submit new sitemap: `https://tstrhub.com/sitemap.xml`
- [ ] Use "Change of Address" tool in GSC (tstr.directory → tstrhub.com)
- [ ] Verify canonical tags on sample pages
- [ ] Check `robots.txt` accessible at `https://tstrhub.com/robots.txt`

---

## Phase 5: Cleanup & Monitoring (Day 3-7)

### 5.1 Monitor for Issues (First 7 Days)
- [ ] Cloudflare Analytics: Check error rates on `tstrhub.com`
- [ ] Supabase Logs: Check auth failures
- [ ] Resend Dashboard: Check email delivery rates
- [ ] PostHog: Verify session recording on new domain
- [ ] Search Console: Monitor indexing status

### 5.2 Update Documentation
- [ ] Update `PROJECT_STATUS.md` with new live URL
- [ ] Update `README.md` if exists
- [ ] Update any API documentation

### 5.3 Decommission Old Domain (After 30 Days)
- [ ] Confirm zero traffic on `tstr.directory` (Analytics)
- [ ] Confirm all search results point to `tstrhub.com`
- [ ] Remove `tstr.directory` from Cloudflare Pages custom domains
- [ ] Optionally: Keep `tstr.directory` as redirect-only (costs nothing on CF)

---

## Risk Assessment & Mitigation

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| SEO ranking loss | Medium | High | 301 redirects, GSC Change of Address, keep old domain 30+ days |
| Auth breakage | Low | High | Test Supabase redirect URLs before DNS switch |
| Email delivery failure | Medium | Medium | Verify Resend domain before switch, test thoroughly |
| Hardcoded domain missed | Medium | Medium | Grep audit post-deploy, automated check in CI |
| Bundle size regression | Low | Medium | Verify build size < 3MB after changes |
| Analytics data loss | Low | Medium | PostHog/GA configured for new domain before switch |

---

## Rollback Plan

If critical issues within 24 hours:
1. Re-add `tstr.directory` as primary custom domain in Pages
2. Remove `tstrhub.com` from Pages custom domains
3. Revert codebase changes (git revert)
4. Push to main → auto-deploy
5. Estimated rollback time: <15 minutes

---

## Checklist Summary

### Infrastructure
- [ ] tstrhub.com added to Cloudflare Pages
- [ ] DNS verified and SSL active
- [ ] tstr.directory redirect configured (301)
- [ ] testersourcing.help redirect configured (301)

### Codebase
- [ ] PUBLIC_BASE_URL env variable added
- [ ] All 25+ files updated to use PUBLIC_BASE_URL
- [ ] Email templates updated (from address, links)
- [ ] IndexNow, contacts, sitemap updated

### External Services
- [ ] Supabase auth URLs updated
- [ ] Resend domain verified
- [ ] PostHog allowed domains updated
- [ ] AdSense site updated
- [ ] Cloudflare Web Analytics updated

### Verification
- [ ] Build passes (lint, verify, build)
- [ ] Staging (pages.dev) works
- [ ] Production (tstrhub.com) works
- [ ] Redirects work (tstr.directory → tstrhub.com)
- [ ] Auth flow works
- [ ] Emails send from new domain
- [ ] Analytics track on new domain
- [ ] GSC change of address submitted

### Post-Launch
- [ ] Monitor 7 days
- [ ] Update documentation
- [ ] Plan old domain decommission

---

## Files Requiring Changes (Detailed)

### Core Configuration
1. `web/tstr-frontend/.env.example` — Add `PUBLIC_BASE_URL`
2. `web/tstr-frontend/astro.config.mjs` — Verify no domain-hardcoded config
3. `web/tstr-frontend/public/_headers` — Verify no domain-specific rules

### Layout & SEO
4. `web/tstr-frontend/src/layouts/BaseLayout.astro` — og:image
5. `web/tstr-frontend/src/pages/sitemap.xml.ts` — baseUrl
6. `web/tstr-frontend/public/robots.txt` — Create new (or generate via endpoint)

### Page Components (JSON-LD & Canonical)
7. `web/tstr-frontend/src/pages/index.astro`
8. `web/tstr-frontend/src/pages/[category]/index.astro`
9. `web/tstr-frontend/src/pages/[category]/[region]/index.astro`
10. `web/tstr-frontend/src/pages/[category]/[standard]/[region]/index.astro`
11. `web/tstr-frontend/src/pages/company/[slug].astro`
12. `web/tstr-frontend/src/pages/listing/[slug].astro`
13. `web/tstr-frontend/src/pages/standards/index.astro`
14. `web/tstr-frontend/src/pages/standards/[slug].astro`
15. `web/tstr-frontend/src/pages/standards/iso-19880-3.astro`
16. `web/tstr-frontend/src/pages/standards/iso-11114-4.astro`
17. `web/tstr-frontend/src/pages/standards/iso-19880-5.astro`
18. `web/tstr-frontend/src/pages/testing/[industry]/[slug].astro`
19. `web/tstr-frontend/src/pages/cv.astro`
20. `web/tstr-frontend/src/pages/login.astro`
21. `web/tstr-frontend/src/pages/signup.astro`
22. `web/tstr-frontend/src/pages/privacy.astro`
23. `web/tstr-frontend/src/pages/terms.astro`
24. `web/tstr-frontend/src/pages/admin/login.astro`

### Library Files
25. `web/tstr-frontend/src/lib/email.ts` — 11+ occurrences
26. `web/tstr-frontend/src/lib/indexnow.ts` — 2 occurrences
27. `web/tstr-frontend/src/lib/contacts.ts` — 7 occurrences

### Cloudflare Pages Dashboard (Manual)
- Custom domains: Add `tstrhub.com`, configure redirects for `tstr.directory` and `testersourcing.help`
- Environment Variables: Add `PUBLIC_BASE_URL=https://tstrhub.com`

### Supabase Dashboard (Manual)
- Authentication → Settings → Site URL: `https://tstrhub.com`
- Authentication → Settings → Redirect URLs: Add `https://tstrhub.com/**`

### Resend Dashboard (Manual)
- Domains: Verify `tstrhub.com`
- Update sending domain in email templates

### PostHog Dashboard (Manual)
- Project Settings → Data Management → Allowed Domains: Add `tstrhub.com`

---

## Approval Required

**This plan requires explicit approval from Al before implementation begins.**

Key decisions needed:
1. **Redirect strategy for testersourcing.help**: 301 redirect to tstrhub.com OR keep as alias?
2. **Email subdomain**: Use `noreply@tstrhub.com` or `noreply@mail.tstrhub.com`?
3. **Timeline**: Execute in single day or phased over weekend?
4. **Rollback trigger**: Define specific metrics that would trigger rollback (e.g., >5% error rate, auth failure >1%)

---

*End of Migration Plan*