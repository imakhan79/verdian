-- ============================================================================
-- Veridian One: complete schema for a fresh Supabase project.
-- Run in the SQL editor. Then run supabase/demo_user.sql for one-click demo login.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Public lead capture
-- ---------------------------------------------------------------------------
create table if not exists public.demo_requests (
  id               uuid primary key default gen_random_uuid(),
  full_name        text check (full_name is null or char_length(full_name) between 2 and 120),
  work_email       text not null check (char_length(work_email) <= 254 and work_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  company_name     text not null check (char_length(company_name) between 2 and 160),
  team_size        text check (team_size is null or team_size in ('1-49', '50-249', '250-999', '1000-4999', '5000+')),
  interested_suite text check (interested_suite is null or interested_suite in ('Customer 360', 'Business OS', 'AI & Data', 'Veridian One Suite')),
  source           text not null default 'hero_modal' check (source in ('hero_modal', 'cta_banner')),
  created_at       timestamptz not null default now()
);
create index if not exists demo_requests_created_at_idx on public.demo_requests (created_at desc);

alter table public.demo_requests enable row level security;
-- Write-only from the public site; read with the service role.
create policy "Public can submit demo requests" on public.demo_requests
  for insert to anon, authenticated with check (true);
grant insert on public.demo_requests to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Workspace tables (every row belongs to one auth user)
-- ---------------------------------------------------------------------------
create table if not exists public.deals (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title              text not null check (char_length(title) between 2 and 160),
  account_name       text not null check (char_length(account_name) between 2 and 160),
  contact_email      text check (contact_email is null or contact_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  amount             numeric(14, 2) not null default 0 check (amount >= 0),
  stage              text not null default 'Discovery'
                     check (stage in ('Discovery', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost')),
  ai_win_probability int not null default 20 check (ai_win_probability between 0 and 100),
  owner_name         text not null default 'You',
  created_at         timestamptz not null default now()
);

create table if not exists public.tickets (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null default auth.uid() references auth.users (id) on delete cascade,
  ticket_number      text not null default ('TCK-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))),
  account_name       text not null check (char_length(account_name) between 2 and 160),
  subject            text not null check (char_length(subject) between 3 and 240),
  channel            text not null default 'Email' check (channel in ('Email', 'Live Chat', 'Voice', 'Portal')),
  priority           text not null default 'Medium' check (priority in ('Low', 'Medium', 'High', 'Critical')),
  status             text not null default 'Open' check (status in ('Open', 'AI Triaged', 'In Progress', 'Resolved')),
  ai_suggested_reply text,
  created_at         timestamptz not null default now(),
  unique (user_id, ticket_number)
);

create table if not exists public.invoices (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  deal_id        uuid references public.deals (id) on delete set null,
  invoice_number text not null default ('INV-' || to_char(now(), 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5))),
  account_name   text not null check (char_length(account_name) between 2 and 160),
  amount         numeric(14, 2) not null check (amount > 0),
  status         text not null default 'Draft' check (status in ('Draft', 'Sent', 'Paid', 'Overdue')),
  due_date       date not null default (current_date + 30),
  created_at     timestamptz not null default now(),
  unique (user_id, invoice_number)
);

create table if not exists public.workflow_automations (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name          text not null check (char_length(name) between 2 and 120),
  trigger_event text not null,
  action_task   text not null,
  is_active     boolean not null default true,
  runs_count    int not null default 0 check (runs_count >= 0),
  created_at    timestamptz not null default now()
);

create table if not exists public.ai_agents (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name            text not null check (char_length(name) between 2 and 80),
  role_type       text not null check (role_type in ('SDR Prospecting Agent', 'Tier-1 Support Agent', 'Billing & Collections Agent', 'Data Hygiene Agent')),
  status          text not null default 'Active' check (status in ('Active', 'Paused')),
  tasks_completed int not null default 0 check (tasks_completed >= 0),
  accuracy_score  numeric(5, 2) not null default 95 check (accuracy_score between 0 and 100),
  created_at      timestamptz not null default now()
);

-- Cross-app activity feed (written by server actions and automations).
create table if not exists public.activity_events (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  module     text not null check (module in ('sales', 'service', 'finance', 'flow', 'agents', 'system')),
  summary    text not null check (char_length(summary) between 2 and 280),
  created_at timestamptz not null default now()
);

-- Marks a workspace as seeded so sample data is generated exactly once.
create table if not exists public.workspace_seeds (
  user_id   uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  seeded_at timestamptz not null default now()
);

create index if not exists deals_user_idx            on public.deals (user_id, created_at desc);
create index if not exists tickets_user_idx          on public.tickets (user_id, created_at desc);
create index if not exists invoices_user_idx         on public.invoices (user_id, created_at desc);
create index if not exists invoices_deal_idx         on public.invoices (deal_id);
create index if not exists automations_user_idx      on public.workflow_automations (user_id, trigger_event);
create index if not exists agents_user_idx           on public.ai_agents (user_id);
create index if not exists activity_user_idx         on public.activity_events (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 3. Row Level Security: owners only
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['deals', 'tickets', 'invoices', 'workflow_automations', 'ai_agents', 'activity_events', 'workspace_seeds'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "Owners read own rows" on public.%I for select to authenticated using ((select auth.uid()) = user_id)', t);
    execute format('create policy "Owners insert own rows" on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "Owners update own rows" on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "Owners remove own rows" on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- An invoice may only reference a deal owned by the same user.
create or replace function public.invoice_deal_owner_check()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.deal_id is not null and not exists (
    select 1 from public.deals d where d.id = new.deal_id and d.user_id = new.user_id
  ) then
    raise exception 'deal % does not belong to this workspace', new.deal_id using errcode = '42501';
  end if;
  return new;
end $$;

create trigger invoice_deal_owner_check
  before insert or update of deal_id on public.invoices
  for each row execute function public.invoice_deal_owner_check();

-- ---------------------------------------------------------------------------
-- 4. Realtime: stream workspace changes to open dashboards
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table
  public.deals, public.tickets, public.invoices, public.workflow_automations, public.ai_agents, public.activity_events;

-- ---------------------------------------------------------------------------
-- 5. Sample-data generator (runs as the calling user; RLS applies)
--    seed_workspace()      -> seeds once per user, returns true when it seeded
--    seed_workspace(true)  -> re-seeds (the app clears the user's rows first)
-- ---------------------------------------------------------------------------
create or replace function public.seed_workspace(force boolean default false)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  inserted int;
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  if force then
    insert into public.workspace_seeds (user_id) values (uid)
      on conflict (user_id) do update set seeded_at = now();
  else
    insert into public.workspace_seeds (user_id) values (uid) on conflict (user_id) do nothing;
    get diagnostics inserted = row_count;
    if inserted = 0 then
      return false;
    end if;
  end if;

  insert into public.deals (user_id, title, account_name, contact_email, amount, stage, ai_win_probability, owner_name, created_at) values
    (uid, 'Global CRM consolidation',        'Corvane Systems',     'amara.okafor@corvane.example',   480000, 'Negotiation', 78, 'Jordan Avery',  now() - interval '12 days'),
    (uid, 'Predictive field service rollout','Teraform Industrial', 'lukas.brenner@teraform.example', 365000, 'Closed Won', 100, 'Riya Mehta',    now() - interval '95 days'),
    (uid, 'KYC onboarding automation',       'Arclight Bank',       'priya.raman@arclight.example',   720000, 'Proposal',    54, 'Jordan Avery',  now() - interval '20 days'),
    (uid, 'Fleet telemetry analytics',       'Halcyon Logistics',   'ops@halcyon.example',            215000, 'Closed Won', 100, 'Sam Okoye',     now() - interval '64 days'),
    (uid, 'Patient support program',         'Basalt Health',       'care@basalt.example',            298000, 'Discovery',   22, 'Riya Mehta',    now() - interval '4 days'),
    (uid, 'Omnichannel loyalty relaunch',    'Northvale Retail',    'cx@northvale.example',           156000, 'Proposal',    47, 'Sam Okoye',     now() - interval '16 days'),
    (uid, 'Usage-led expansion: 400 seats',  'Corvane Systems',     'amara.okafor@corvane.example',   188000, 'Discovery',   31, 'Jordan Avery',  now() - interval '2 days'),
    (uid, 'Clinical trial CRM',              'Lumen Biotech',       'bd@lumen.example',               410000, 'Negotiation', 69, 'Riya Mehta',    now() - interval '27 days'),
    (uid, 'Dealer partner portal',           'Teraform Industrial', 'channels@teraform.example',      132000, 'Proposal',    58, 'Sam Okoye',     now() - interval '9 days'),
    (uid, 'Wealth advisor workspace',        'Arclight Bank',       'wealth@arclight.example',        264000, 'Closed Won', 100, 'Jordan Avery',  now() - interval '38 days'),
    (uid, 'Returns automation pilot',        'Northvale Retail',    'ops@northvale.example',           74000, 'Closed Lost',  0, 'Sam Okoye',     now() - interval '48 days'),
    (uid, 'Data fabric for R&D',             'Quarry Labs',         'cto@quarry.example',             339000, 'Closed Won', 100, 'Riya Mehta',    now() - interval '125 days'),
    (uid, 'Service desk migration',          'Halcyon Logistics',   'it@halcyon.example',              98000, 'Discovery',   18, 'Sam Okoye',     now() - interval '1 day'),
    (uid, 'Payer relations hub',             'Basalt Health',       'payer@basalt.example',           177000, 'Closed Won', 100, 'Jordan Avery',  now() - interval '155 days');

  insert into public.invoices (user_id, deal_id, invoice_number, account_name, amount, status, due_date, created_at)
  select uid, d.id, v.num, d.account_name, v.amt, v.status, (current_date + v.due_offset), now() - (v.age || ' days')::interval
  from (values
    ('Predictive field service rollout', 'INV-2026-0418', 182500::numeric, 'Paid',    -60, 90),
    ('Predictive field service rollout', 'INV-2026-0533', 182500::numeric, 'Sent',     12, 18),
    ('Fleet telemetry analytics',        'INV-2026-0471', 215000::numeric, 'Paid',    -30, 60),
    ('Wealth advisor workspace',         'INV-2026-0512', 132000::numeric, 'Overdue',  -6, 36),
    ('Wealth advisor workspace',         'INV-2026-0540', 132000::numeric, 'Draft',    30,  2),
    ('Data fabric for R&D',              'INV-2026-0377', 339000::numeric, 'Paid',    -95, 120),
    ('Payer relations hub',              'INV-2026-0329', 177000::numeric, 'Paid',   -125, 150)
  ) as v(deal_title, num, amt, status, due_offset, age)
  join public.deals d on d.title = v.deal_title and d.user_id = uid;

  insert into public.invoices (user_id, invoice_number, account_name, amount, status, due_date, created_at) values
    (uid, 'INV-2026-0549', 'Lumen Biotech',  18500, 'Sent',    current_date + 21, now() - interval '5 days'),
    (uid, 'INV-2026-0502', 'Quarry Labs',    42000, 'Overdue', current_date - 11, now() - interval '41 days');

  insert into public.tickets (user_id, ticket_number, account_name, subject, channel, priority, status, ai_suggested_reply, created_at) values
    (uid, 'TCK-10482', 'Arclight Bank',       'SSO login loop for 40 advisors after IdP certificate rotation', 'Voice',     'Critical', 'Open',        null, now() - interval '35 minutes'),
    (uid, 'TCK-10479', 'Corvane Systems',     'Forecast rollup missing EMEA commit category',                  'Email',     'High',     'AI Triaged',  'Hi Amara, thanks for flagging this. The EMEA commit category was excluded by a filter added in last week''s forecast template update. I''ve restored it in your rollup and the numbers now reconcile to $12.4M. No action is needed on your side.', now() - interval '3 hours'),
    (uid, 'TCK-10476', 'Teraform Industrial', 'Dealer portal: parts availability not refreshing',              'Portal',    'High',     'In Progress', null, now() - interval '6 hours'),
    (uid, 'TCK-10471', 'Basalt Health',       'Request: export consent records for audit',                     'Email',     'Medium',   'Open',        null, now() - interval '9 hours'),
    (uid, 'TCK-10468', 'Northvale Retail',    'Loyalty points not applied to split shipment',                  'Live Chat', 'Medium',   'Open',        null, now() - interval '14 hours'),
    (uid, 'TCK-10463', 'Halcyon Logistics',   'Add 25 seats to the operations workspace',                      'Portal',    'Low',      'Open',        null, now() - interval '20 hours'),
    (uid, 'TCK-10455', 'Lumen Biotech',       'Invoice INV-2026-0549 shows wrong PO number',                   'Email',     'Low',      'Resolved',    'Hi team, we''ve reissued INV-2026-0549 with PO 7781-LB. The corrected PDF is attached and the original has been voided.', now() - interval '2 days'),
    (uid, 'TCK-10451', 'Quarry Labs',         'Warehouse connector timing out on large joins',                 'Live Chat', 'High',     'Resolved',    null, now() - interval '3 days');

  insert into public.ai_agents (user_id, name, role_type, status, tasks_completed, accuracy_score, created_at) values
    (uid, 'Nova',   'SDR Prospecting Agent',       'Active', 1284, 92.40, now() - interval '90 days'),
    (uid, 'Atlas',  'Tier-1 Support Agent',        'Active', 8910, 96.80, now() - interval '120 days'),
    (uid, 'Ledger', 'Billing & Collections Agent', 'Active',  642, 98.10, now() - interval '60 days'),
    (uid, 'Sieve',  'Data Hygiene Agent',          'Paused',  311, 99.30, now() - interval '45 days');

  insert into public.workflow_automations (user_id, name, trigger_event, action_task, is_active, runs_count, created_at) values
    (uid, 'Won deals become draft invoices',   'deal.closed_won',  'invoice.create_draft',     true,  42, now() - interval '80 days'),
    (uid, 'Critical tickets get an AI draft',  'ticket.critical',  'ticket.ai_draft',          true,  18, now() - interval '70 days'),
    (uid, 'Chase overdue invoices',            'invoice.overdue',  'invoice.payment_reminder', true,   9, now() - interval '50 days'),
    (uid, 'Paid invoices open a renewal',      'invoice.paid',     'deal.create_renewal',      false,  3, now() - interval '30 days');

  insert into public.activity_events (user_id, module, summary, created_at) values
    (uid, 'service', 'Critical ticket TCK-10482 opened by Arclight Bank via Voice',              now() - interval '35 minutes'),
    (uid, 'agents',  'Atlas drafted a reply for TCK-10479 (Corvane Systems)',                    now() - interval '3 hours'),
    (uid, 'sales',   'Usage-led expansion: 400 seats created for Corvane Systems',               now() - interval '2 days'),
    (uid, 'finance', 'INV-2026-0540 drafted automatically from a won deal',                      now() - interval '2 days'),
    (uid, 'flow',    'Chase overdue invoices ran for INV-2026-0502 (Quarry Labs)',               now() - interval '4 days'),
    (uid, 'sales',   'Global CRM consolidation moved to Negotiation',                            now() - interval '5 days');

  return true;
end;
$$;

revoke all on function public.seed_workspace(boolean) from public, anon;
grant execute on function public.seed_workspace(boolean) to authenticated;
