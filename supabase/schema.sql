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
drop policy if exists "code when two-step is on" on public.progress;
create policy "code when two-step is on" on public.progress as restrictive to authenticated
  using (array[(select auth.jwt() ->> 'aal')] <@ (
    select case when count(id) > 0 then array['aal2'] else array['aal1', 'aal2'] end
    from auth.mfa_factors where (select auth.uid()) = user_id and status = 'verified'))
  with check (array[(select auth.jwt() ->> 'aal')] <@ (
    select case when count(id) > 0 then array['aal2'] else array['aal1', 'aal2'] end
    from auth.mfa_factors where (select auth.uid()) = user_id and status = 'verified'));
