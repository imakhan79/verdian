-- Veridian One · Contact Center: voice, IVR queues, dialer, roster, knowledge base.

alter table public.demo_requests add column if not exists agent_seat_count text
  check (agent_seat_count is null or agent_seat_count in ('10-49', '50-199', '200-499', '500+'));
alter table public.demo_requests add column if not exists primary_use_case text
  check (primary_use_case is null or primary_use_case in ('Inbound Support', 'Outbound Sales', 'Collections', 'Full Contact Center + CRM'));

alter table public.deals add column if not exists contact_phone text
  check (contact_phone is null or contact_phone ~ '^\+?[0-9 ()-]{7,20}$');

create table if not exists public.voice_calls (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null default auth.uid() references auth.users (id) on delete cascade,
  call_sid         text not null default ('CA' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 24)),
  caller_name      text not null check (char_length(caller_name) between 1 and 120),
  caller_phone     text not null check (caller_phone ~ '^\+?[0-9 ()-]{3,20}$'),
  account_name     text,
  direction        text not null check (direction in ('Inbound', 'Outbound', 'AI Handover')),
  queue_name       text,
  duration_seconds int not null default 0 check (duration_seconds >= 0),
  wait_seconds     int not null default 0 check (wait_seconds >= 0),
  sentiment        text not null default 'Neutral' check (sentiment in ('Positive', 'Neutral', 'Frustrated')),
  disposition      text not null check (disposition in ('Resolved', 'Escalated', 'Callback Scheduled', 'Voicemail Left', 'Sale Closed')),
  transcript_json  jsonb not null default '[]'::jsonb,
  ai_summary       text,
  created_at       timestamptz not null default now(),
  unique (user_id, call_sid)
);

create table if not exists public.call_queues (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null default auth.uid() references auth.users (id) on delete cascade,
  queue_name         text not null check (char_length(queue_name) between 2 and 80),
  ivr_keypress       text not null check (ivr_keypress ~ '^Press [0-9]$'),
  routing_strategy   text not null default 'Skills-Based' check (routing_strategy in ('Skills-Based', 'Round Robin', 'Least Occupied')),
  sla_target_seconds int not null default 30 check (sla_target_seconds between 5 and 3600),
  waiting_calls      int not null default 0 check (waiting_calls >= 0),
  active_agents      int not null default 0 check (active_agents >= 0),
  callback_enabled   boolean not null default true,
  created_at         timestamptz not null default now(),
  unique (user_id, ivr_keypress)
);

create table if not exists public.dialer_campaigns (
  id                      uuid primary key default gen_random_uuid(),
  user_id                 uuid not null default auth.uid() references auth.users (id) on delete cascade,
  campaign_name           text not null check (char_length(campaign_name) between 2 and 120),
  dialer_mode             text not null default 'Power Dialer' check (dialer_mode in ('Power Dialer', 'Predictive', 'Preview')),
  total_leads             int not null default 0 check (total_leads >= 0),
  connected_count         int not null default 0 check (connected_count >= 0),
  voicemails_dropped      int not null default 0 check (voicemails_dropped >= 0),
  voicemail_drop_template text not null default '',
  status                  text not null default 'Paused' check (status in ('Running', 'Paused', 'Completed')),
  created_at              timestamptz not null default now()
);

create table if not exists public.agent_roster (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null default auth.uid() references auth.users (id) on delete cascade,
  agent_name          text not null check (char_length(agent_name) between 1 and 80),
  role                text not null check (role in ('Senior Support', 'SDR Outbound', 'Billing Specialist', 'AI Voice Agent')),
  skills              text[] not null default '{}',
  presence_status     text not null default 'Offline' check (presence_status in ('Available', 'On Call', 'After-Call Work', 'Break', 'Offline')),
  current_call_topic  text,
  calls_handled_today int not null default 0 check (calls_handled_today >= 0),
  csat_score          numeric(3, 2) not null default 4.5 check (csat_score between 0 and 5),
  is_self             boolean not null default false,
  status_since        timestamptz not null default now(),
  created_at          timestamptz not null default now()
);
-- Exactly one roster row per workspace represents the signed-in agent.
create unique index if not exists agent_roster_self_idx on public.agent_roster (user_id) where is_self;

create table if not exists public.kb_articles (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title            text not null check (char_length(title) between 2 and 160),
  category         text not null,
  trigger_keywords text[] not null default '{}',
  snippet          text not null,
  created_at       timestamptz not null default now()
);

create index if not exists voice_calls_user_idx   on public.voice_calls (user_id, created_at desc);
create index if not exists call_queues_user_idx   on public.call_queues (user_id);
create index if not exists campaigns_user_idx     on public.dialer_campaigns (user_id, created_at);
create index if not exists roster_user_idx        on public.agent_roster (user_id);
create index if not exists kb_user_idx            on public.kb_articles (user_id);
create index if not exists kb_keywords_idx        on public.kb_articles using gin (trigger_keywords);

do $$
declare t text;
begin
  foreach t in array array['voice_calls', 'call_queues', 'dialer_campaigns', 'agent_roster', 'kb_articles'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "Owners read own rows" on public.%I for select to authenticated using ((select auth.uid()) = user_id)', t);
    execute format('create policy "Owners insert own rows" on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "Owners update own rows" on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "Owners remove own rows" on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

alter publication supabase_realtime add table
  public.voice_calls, public.call_queues, public.dialer_campaigns, public.agent_roster, public.kb_articles;
