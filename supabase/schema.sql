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

-- Two-step sign-in is required: every player reaches their row only in a session where they entered a code from an
-- authenticator app (aal2). A player with no app yet sets one up first; confirming it raises the session to aal2.
-- Restrictive, so it narrows the rules above, never widens them.
drop policy if exists "code when two-step is on" on public.progress;
drop function if exists private.has_two_step();
drop policy if exists "code for every account" on public.progress;
create policy "code for every account" on public.progress as restrictive to authenticated
  using ((select auth.jwt() ->> 'aal') = 'aal2')
  with check ((select auth.jwt() ->> 'aal') = 'aal2');
