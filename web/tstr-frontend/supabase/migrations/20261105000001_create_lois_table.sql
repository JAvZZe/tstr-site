-- Pay-per-lead pilot LOI tracking
CREATE TABLE IF NOT EXISTS public.lois (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid REFERENCES public.listings(id) ON DELETE SET NULL,
  lab_name text NOT NULL,
  contact_name text,
  contact_email text NOT NULL,
  agreed_price_usd numeric(10,2) NOT NULL DEFAULT 25.00,
  price_band text CHECK (price_band IN ('A','B','C','flat')) DEFAULT 'A',
  pilot_days integer NOT NULL DEFAULT 90,
  lead_cap integer NOT NULL DEFAULT 20,
  status text NOT NULL DEFAULT 'sent' CHECK (status IN ('draft','sent','signed','declined','expired')),
  sent_at timestamptz,
  signed_at timestamptz,
  pdf_url text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- RLS: service-role + lab owner read; public no access
ALTER TABLE public.lois ENABLE ROW LEVEL SECURITY;
CREATE POLICY "lois_service_role_all" ON public.lois
  FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "lois_owner_read" ON public.lois
  FOR SELECT TO authenticated
  USING (listing_id IN (SELECT id FROM public.listings WHERE owner_id = auth.uid()));
