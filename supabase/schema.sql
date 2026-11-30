-- Veridian: demo request capture.
-- Run in the Supabase SQL editor (or as a migration).

create table if not exists public.demo_requests (
  id            uuid primary key default gen_random_uuid(),
  full_name     text check (full_name is null or char_length(full_name) between 2 and 120),
  work_email    text not null check (
                  char_length(work_email) <= 254
                  and work_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
                ),
  company_name  text not null check (char_length(company_name) between 2 and 160),
  company_size  text check (
                  company_size is null
                  or company_size in ('1-49', '50-249', '250-999', '1000-4999', '5000+')
                ),
  source        text not null default 'hero_modal' check (source in ('hero_modal', 'cta_banner')),
  created_at    timestamptz not null default now()
);

create index if not exists demo_requests_created_at_idx on public.demo_requests (created_at desc);
create index if not exists demo_requests_work_email_idx on public.demo_requests (lower(work_email));

alter table public.demo_requests enable row level security;

-- Anyone (signed out or signed in) may submit a request.
-- There is deliberately no SELECT/UPDATE/DELETE policy: submissions are write-only
-- from the public site and are read with the service role (dashboard, CRM sync, etc.).
drop policy if exists "Public can submit demo requests" on public.demo_requests;
create policy "Public can submit demo requests"
  on public.demo_requests
  for insert
  to anon, authenticated
  with check (true);

grant insert on public.demo_requests to anon, authenticated;
