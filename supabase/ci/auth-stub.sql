-- For CI only: the parts of a Supabase database that schema.sql relies on, so the row rules can be tested
-- on plain PostgreSQL. auth.uid() reads the signed-in user's id the way Supabase does, from the request's JWT.
do $$ begin
  if not exists (select from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
end $$;
create schema if not exists auth;
create table if not exists auth.users (id uuid primary key);
create or replace function auth.uid() returns uuid language sql stable as $$
  select nullif(coalesce(current_setting('request.jwt.claim.sub', true),
                         (current_setting('request.jwt.claims', true)::jsonb ->> 'sub')), '')::uuid
$$;
-- auth.jwt(): the request's claims; Supabase always includes aal (aal1, or aal2 after a second factor).
create or replace function auth.jwt() returns jsonb language sql stable as $$
  select jsonb_build_object('aal', 'aal1') || coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb, '{}'::jsonb)
$$;
create table if not exists auth.mfa_factors (id uuid primary key, user_id uuid not null, status text not null);
grant usage on schema public, auth to anon, authenticated;
grant execute on function auth.jwt() to anon, authenticated;
-- Like Supabase, signed-in players get no grant on auth.mfa_factors: schema.sql must not need one.
grant execute on function auth.uid() to anon, authenticated;
-- Supabase grants these by default on new tables; the test checks schema.sql takes the extra ones away.
alter default privileges in schema public grant all on tables to anon, authenticated;
