# PLAN: TSTR Hub Tool Fixes & Additions

> **Created**: 2026-09-12
> **Validated**: Run `bash scripts/tstr-overnight-verify.sh` after each fix
> **Stack**: Astro 5.x + Supabase + Python 3.9 (OCI) + Cloudflare Pages

---

## P0 — ai-search.ts Security Fix (service-role key exposure)

### Problem
`web/tstr-frontend/src/pages/api/ai-search.ts` hardcodes `SUPABASE_SERVICE_ROLE_KEY` to query listings from a **client-callable** endpoint. This key bypasses RLS — anyone extracting it gets full DB admin.

### Plan
1. Create a Supabase Edge Function `search-listings` that holds the service key server-side
2. Edge Function: accepts `{ query, category_slug?, region?, keywords? }` → runs the same filtered query → returns results
3. Replace `ai-search.ts` to call the Edge Function (anon key only) instead of direct Supabase SDK with service key
4. Remove `SUPABASE_SERVICE_ROLE_KEY` from `ai-search.ts` entirely

### Validation Gate
```bash
# Test 1: Edge Function deploys and returns results
curl -s https://haimjeaetrsaauitrhfy.supabase.co/functions/v1/search-listings \
  -H "Authorization: Bearer $PUBLIC_SUPABASE_ANON_KEY" \
  -d '{"query":"hydrogen testing"}' | jq .

# Test 2: ai-search.ts no longer contains service-role key
grep -c "SUPABASE_SERVICE_ROLE_KEY" web/tstr-frontend/src/pages/api/ai-search.ts
# Expected: 0

# Test 3: Frontend build still passes
cd web/tstr-frontend && npm run build 2>&1 | tail -5
# Expected: "Build completed" or equivalent success

# Test 4: Endpoint returns results for sample queries
curl -s https://<deploy-deployed-domain>/api/api/search \
  -d '{"query":"SABIC"}' | jq '.total'
# Expected: >= 1
```

---

## P0 — Scraper Failure Alerting (Telegram)

### Problem
`monitor_scraper.py` detects errors but only writes to a local log file. No one knows scrapers failed until listings stop updating.

### Plan
1. Add Telegram bot notification to `monitor_scraper.py` (Telegram is free, lightweight)
2. Read `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` from `.env`
3. On error detection: send concise message with error count + last error line
4. Rate limit: max 1 message per hour to avoid spam
5. Wire into OCI cron alongside scraper runs (or into local cron calling the monitor)

### Validation Gate
```bash
# Test 1: Monitor with no errors returns 0, sends nothing
python3 monitor_scraper.py; echo "Exit: $?"
# Expected: Exit 0

# Test 2: Inject fake error, run monitor, verify Telegram message
echo "$(date '+%Y-%m-%d %H:%M:%S') CRON JOB FAILED: test scraper" >> scraper.log
python3 monitor_scraper.py
# Expected: Exit 1 + Telegram message received

# Test 3: Rate limit respected — second run within hour does not re-alert
python3 monitor_scraper.py
# Expected: Exit 1 but no new Telegram message

# Test 4: .env vars loaded correctly
python3 -c "from dotenv import load_dotenv; load_dotenv('.env'); import os; assert os.getenv('TELEGRAM_BOT_TOKEN'), 'Missing TELEGRAM_BOT_TOKEN'"
# Expected: No assertion error
```

---

## P1 — Supabase Secrets Rotation Tracking

### Problem
19 GitHub secret-scanning alerts remain OPEN because rotated secrets aren't tracked systematically. Need a way to verify rotation completion.

### Plan
This is a **process** fix, not code:
1. Add a `ROTATION_STATUS.md` doc that tracks each exposed credential
2. For each: old value location → rotation date → new value deployed to (Cloudflare/OCI/GitHub)
3. After rotation: dismiss GitHub alert

### Validation Gate
```bash
# Test: Document exists and has required structure
test -f ROTATION_STATUS.md && grep -c "COMPLETED\|PENDING" ROTATION_STATUS.md
# Expected: > 0 entries
```

---

## P1 — Admin Dashboard (Minimal)

### Problem
No visibility into scraper health, listing counts, or error rates without SSH-ing to OCI.

### Plan
1. Create `web/tstr-frontend/src/pages/admin.astro` — password-protected (basic auth via Cloudflare Access or simple env-gated secret)
2. Show: total listings, last scraper run timestamp, listings by category (bar chart), recent errors
3. Query Supabase anon-level data only (safe for client)

### Validation Gate
```bash
# Test 1: Admin page renders
curl -s https://tstr.directory/admin | head -20
# Expected: HTML with dashboard content

# Test 2: Listing count matches DB
curl -s https://tstr.directory/api/listings-count | jq '.total'
# Expected: matches SELECT COUNT(*) FROM listings
```

---

## P2 — IAF API Activation

### Problem
`iaf_api_client.py` is a skeleton with `# TODO: Implement actual API call`. Needs: registration, key purchase, real implementation.

### Plan
1. Manual step: register at iafcertsearch.org, purchase Basic 499
2. Implement search endpoint in `iaf_api_client.py` (free search, credit-conscious)
3. Implement verify endpoint (consumes credit, caches result)
4. Add IAF verification column to listings table (migration)

### Validation Gate
```bash
# Test 1: Search returns matches
python3 -c "from iaf_api_client import IAFVerifyClient; c=IAFVerifyClient(); print(c.search('SGS'))"
# Expected: list of IAFCompanyMatch-like dicts

# Test 2: Verify consumes credit, returns cert data
python3 -c "from iaf_api_client import IAFVerifyClient; c=IAFVerifyClient(); print(c.verify_company('...'))"
# Expected: certifications list with standard/scope/status
```

---

## P2 — Dead-Link Re-scan on OCI

### Problem
`cleanup_invalid_urls.py` produced false positives on the local VM. Needs to run from OCI's clean network.

### Plan
1. Copy script to OCI if not already there
2. Run from OCI: `python3 cleanup_invalid_urls.py --dry-run` first
3. Review output, apply fixes with valid credential

### Validation Gate
```bash
# On OCI:
python3 ~/tstr-scraper/cleanup_invalid_urls.py --dry-run | head -20
# Expected: list of URLs flagged as invalid with HTTP status codes
# Manual review: spot-check 5 flagged URLs to confirm they're truly dead
```

---

## Execution Order

| Step | Task | Depends On |
|------|------|-----------|
| 1 | ai-search.ts security fix | None (URGENT) |
| 2 | Scraper Telegram alerting | None |
| 3 | Supabase Edge Function for search | Step 1 |
| 4 | Secret rotation tracking doc | None (parallel) |
| 5 | Admin dashboard | Steps 1-3 |
| 6 | Dead-link re-scan on OCI | None (parallel) |
| 7 | IAF API activation | Manual key purchase |

---

## Anti-Patterns to Avoid
- ❌ Replacing service-role key with another privileged key (defeats purpose)
- ❌ Alerting on every log line (alert fatigue)
- ❌ Building full admin framework (over-engineering — minimal viable dashboard only)
- ❌ Running dead-link scan from local VM (false positives)
- ❌ Implementing all IAF endpoints at once (start with search only)
