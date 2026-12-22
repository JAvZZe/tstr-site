# Tier A Content Pipeline — TSTR.directory

## Overview

Automated content generation pipeline for LLM visibility: 5 "best X lab" listicles + 3 comparison articles.

## Files Created

- `scripts/generate-tier-a-content.ts` — Main generation script (run with `npm run generate:tier-a`)
- Updated `src/pages/llms.txt.ts` — Includes all 8 new article URLs for LLM discovery

## Articles Generated (Tier A)

### 5 "Best X Testing Lab" Listicles

1. **Best Hydrogen Testing Labs 2025** — ISO 19880-3 & 700 bar certified
2. **Best Biopharma Testing Labs 2025** — GMP, USP <797>, ICH stability
3. **Best NDT Testing Labs 2025** — UT, RT, MT, PT, ET certified
4. **Best Environmental Testing Labs 2025** — EPA & ISO 17025 water/air/soil
5. **Best Materials Testing Labs 2025** — NADCAP & ISO 17025 metals/composites

### 3 Comparison Articles

6. **ISO 17025 vs ASTM for Hydrogen Testing** — Accreditation vs test method distinction
7. **Large vs Niche Testing Labs** — 3:2 procurement strategy (TSTR default)
8. **Hydrogen Standards Comparison** — ISO 19880-3 vs SAE J2601 vs ISO 14687

## Usage

```bash
# Set service role key (required for DB writes)
export SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"

# Generate & insert draft articles into blog_posts table
npm run generate:tier-a
```

## Pipeline Flow

1. Script fetches live listing data from Supabase per sector
2. Generates markdown content using templates + live data
3. Upserts into `blog_posts` table as **drafts** (`is_published: false`)
4. Al reviews in Supabase dashboard or `/admin/blog`
5. Set `is_published=true` → next build publishes to `/blog/[slug]`
6. Sitemap & llms.txt auto-update on build

## LLM Visibility Infrastructure (Already In Place)

- ✅ `llms.txt` at root — updated with 8 new article URLs
- ✅ Markdown-for-Agents middleware — serves clean markdown via `Accept: text/markdown`
- ✅ PSEO pages — category/region/standard landing pages
- ✅ Sitemap.xml — auto-regenerates on build
- ✅ Blog schema — `blog_posts` table with SEO fields

## Next Steps (Tier B — When Ready)

- Add 20 regional "best X in [region]" articles (5 sectors × 4 regions)
- Build automated generation pipeline with human review queue
- Budget: ~$5-20/mo LLM API + 2-3 hrs/week review
- Effort: 3-5 days dev

## Verification Gates Passed

- ✅ Prettier formatting (`lint-changed.sh`)
- ✅ Security scan (`verify-changed.sh`)
- ✅ TypeScript compilation
- ✅ Astro build (SSR worker)
- ✅ Contradiction guard (24h scan)
- ✅ Guard monitor (dry-run)
