-- Shilov Puzzles: one row of saved progress per signed-in player.
-- Run this once in the Supabase SQL editor. It is safe to run again.

create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  state      jsonb not null,
  updated_at timestamptz not null default now(),
  -- A save is a few kilobytes; this stops anyone using the table as free storage.
  constraint progress_state_size check (pg_column_size(state) < 262144),
  constraint progress_state_object check (jsonb_typeof(state) = 'object')
);

-- Row Level Security: with it on and these policies, a signed-in player can read, add and change only
-- their own row, and someone who is not signed in can do nothing. There is no delete policy: Start over
-- writes an empty save, and deleting the player in Supabase → Authentication removes the row with them.
alter table public.progress enable row level security;

drop policy if exists "read own progress" on public.progress;
drop policy if exists "add own progress" on public.progress;
drop policy if exists "change own progress" on public.progress;
create policy "read own progress" on public.progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own progress" on public.progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "change own progress" on public.progress
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.progress from anon;
revoke all on public.progress from authenticated;
grant select, insert, update on public.progress to authenticated;

-- Two-step sign-in: a player who has set up an authenticator app reaches their row only in a session where they
-- entered its code (aal2). Everyone else is unaffected. Restrictive, so it narrows the rules above, never widens them.
-- Signed-in players may not read auth.mfa_factors themselves, so a function that runs as its owner answers the one
-- question the rule needs, for the player asking and no one else. It lives in a schema the API does not serve.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;
create or replace function private.has_two_step() returns boolean
  language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from auth.mfa_factors where user_id = (select auth.uid()) and status = 'verified')
$$;
revoke all on function private.has_two_step() from public;
grant execute on function private.has_two_step() to authenticated;

drop policy if exists "code when two-step is on" on public.progress;
create policy "code when two-step is on" on public.progress as restrictive to authenticated
  using ((select auth.jwt() ->> 'aal') = 'aal2' or not (select private.has_two_step()))
  with check ((select auth.jwt() ->> 'aal') = 'aal2' or not (select private.has_two_step()));
