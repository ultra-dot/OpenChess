-- ============================================================================
-- OpenChess Supabase Schema (Run once in Supabase Dashboard -> SQL Editor)
-- ============================================================================

-- 1. User Progress & Settings (1 row per authenticated user)
create table if not exists public.user_sync (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text,
  progress_json jsonb not null default '{}'::jsonb,
  settings_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security (strict per-user isolation)
alter table public.user_sync enable row level security;

create policy "Users can view their own OpenChess sync data"
  on public.user_sync
  for select
  using (auth.uid() = user_id);

create policy "Users can insert their own OpenChess sync data"
  on public.user_sync
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own OpenChess sync data" on public.user_sync;
create policy "Users can update their own OpenChess sync data"
  on public.user_sync
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own OpenChess sync data" on public.user_sync;
create policy "Users can delete their own OpenChess sync data"
  on public.user_sync
  for delete
  using (auth.uid() = user_id);

-- Auto-update updated_at timestamp
create or replace function public.touch_user_sync_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_user_sync_updated_at on public.user_sync;
create trigger trg_user_sync_updated_at
  before update on public.user_sync
  for each row
  execute function public.touch_user_sync_updated_at();
