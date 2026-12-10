create table if not exists public.page_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default pg_catalog.now(),
  event_name text not null check (event_name in (
    'page_view','quiz_started','quiz_answered','quiz_completed','quiz_dismissed',
    'hero_cta_clicked','offer_cta_clicked','checkout_started','checkout_created',
    'checkout_error','paid'
  )),
  visitor_id uuid not null,
  session_id uuid not null,
  page_path text not null default '/',
  referrer_host text,
  event_data jsonb not null default '{}'::jsonb
);
create index if not exists page_events_created_at_idx
  on public.page_events (created_at desc);
create index if not exists page_events_event_created_idx
  on public.page_events (event_name, created_at desc);
alter table public.page_events enable row level security;
revoke all on table public.page_events from public, anon, authenticated;
grant all on table public.page_events to service_role;
