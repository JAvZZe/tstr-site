-- Add vendor ICP (ideal customer profile) fields to listings
-- Enables matchmaking and recommendations between buyers and testing labs.

ALTER TABLE public.listings
  ADD COLUMN IF NOT EXISTS target_industries text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS test_types text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS min_company_size text,
  ADD COLUMN IF NOT EXISTS max_company_size text,
  ADD COLUMN IF NOT EXISTS certifications text[] DEFAULT '{}';

COMMENT ON COLUMN public.listings.target_industries IS 'Industries the vendor targets (e.g. aerospace, automotive, energy).';
COMMENT ON COLUMN public.listings.test_types IS 'Testing service types offered (e.g. mechanical, chemical, environmental).';
COMMENT ON COLUMN public.listings.min_company_size IS 'Minimum buyer company size the vendor serves (e.g. 1-10, 11-50, 51-200, 201-1000, 1000+).';
COMMENT ON COLUMN public.listings.max_company_size IS 'Maximum buyer company size the vendor serves.';
COMMENT ON COLUMN public.listings.certifications IS 'Vendor accreditations/certifications (e.g. ISO 17025, A2LA).';

-- Backfill certifications from existing certifications_url? none. Backfill test_types from tags where possible (no-op safe).
UPDATE public.listings
SET test_types = COALESCE(tags, '{}')
WHERE (test_types IS NULL OR test_types = '{}')
  AND tags IS NOT NULL AND array_length(tags, 1) > 0;

-- Backfill target_industries from category name (best-effort, lowercase slug).
UPDATE public.listings l
SET target_industries = ARRAY[LOWER(REPLACE(c.name, ' ', '-'))]
FROM public.categories c
WHERE l.category_id = c.id
  AND (l.target_industries IS NULL OR l.target_industries = '{}');
