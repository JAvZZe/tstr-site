-- Add logo_url column to listings for brand identity in search results
-- Applied: <pending token refresh>

ALTER TABLE public.listings
  ADD COLUMN IF NOT EXISTS logo_url text;

COMMENT ON COLUMN public.listings.logo_url
  IS 'Public URL for the listing brand logo, displayed in search results and listing header.';
