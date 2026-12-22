-- job_applications: tracking for job-seeking / income-stream profile
-- Service-role only (internal log for Alber's personal tracking)

create table if not exists public.job_applications (
  uuid uuid primary key default gen_random_uuid(),
  company text not null,
  role text not null,
  status text not null default 'prospecting' check (status in ('prospecting','applied','screening','interview','offer','rejected','withdrawn')),
  applied_date date,
  source text, -- linkedin, referral, cold_email, job_board, tstr_network, other
  salary_range text, -- e.g. "R800k-R1.2M", "$150k-$200k", "negotiable"
  notes text,
  follow_up_date date,
  contact_person text,
  contact_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index for sorting by recency
create index idx_job_applications_created on public.job_applications (created_at desc);

-- Index for filtering by status
create index idx_job_applications_status on public.job_applications (status, created_at desc);

-- RLS: only service_role can read/write (internal personal log)
alter table public.job_applications enable row level security;

create policy "service_role only"
  on public.job_applications
  for all
  to service_role
  using (true)
  with check (true);

-- Trigger to keep updated_at fresh
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists trg_job_applications_updated_at on public.job_applications;
create trigger trg_job_applications_updated_at
  before update on public.job_applications
  for each row execute function public.touch_updated_at();
