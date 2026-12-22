-- Add lab_size tier classification to listings (large/small/niche)
-- Enables 3:2 large:small mix enforcement in RFQ auto-shortlisting.

ALTER TABLE public.listings
  ADD COLUMN IF NOT EXISTS lab_size text DEFAULT 'small';

ALTER TABLE public.listings
  ADD CONSTRAINT listings_lab_size_check
  CHECK (lab_size IN ('large', 'small', 'niche'))
  NOT VALID;

-- Backfill: large labs = claimed/premium OR serves enterprise (min_company_size 201+)
UPDATE public.listings
SET lab_size = 'large'
WHERE claimed = true OR premium = true
   OR LOWER(COALESCE(min_company_size, '')) ~ '(201|501|1000|\+)';

-- Everything else stays 'small' (default). 'niche' is set manually.

COMMENT ON COLUMN public.listings.lab_size IS 'Lab tier classification for RFQ mix enforcement: large/small/niche.';