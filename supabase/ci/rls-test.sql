-- For CI only: try to break the row rules in schema.sql. Any failed check stops psql with an error.
\set ON_ERROR_STOP on
insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');

create or replace function pg_temp.must_fail(q text, what text) returns void language plpgsql as $$
begin
  begin execute q; exception when others then return; end;
  raise exception 'should have been refused: %', what;
end $$;
create or replace function pg_temp.check(ok boolean, what text) returns void language plpgsql as $$
begin if not ok then raise exception 'failed: %', what; end if; end $$;

-- Alice, signed in, saves her own progress.
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
insert into public.progress (user_id, state) values ('00000000-0000-0000-0000-00000000000a', '{"v":3,"skills":{"det2":{"stars":2}}}');
update public.progress set state = '{"v":3,"skills":{"det2":{"stars":3}}}' where user_id = '00000000-0000-0000-0000-00000000000a';
select pg_temp.check((select count(*) from public.progress) = 1, 'alice sees her own row');
select pg_temp.must_fail($q$insert into public.progress (user_id, state) values ('00000000-0000-0000-0000-00000000000b', '{}')$q$, 'alice writing bob''s row');
select pg_temp.must_fail($q$delete from public.progress$q$, 'deleting a row');
select pg_temp.must_fail($q$insert into public.progress (user_id, state) values ('00000000-0000-0000-0000-00000000000a', '"text"') on conflict (user_id) do update set state = excluded.state$q$, 'a save that is not an object');
select pg_temp.must_fail(format('update public.progress set state = %L', jsonb_build_object('pad', repeat('x', 400000))), 'an oversized save');

-- Bob, signed in, cannot see or change Alice's row, even by asking for it by id.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);
select pg_temp.check((select count(*) from public.progress) = 0, 'bob sees no rows of alice''s');
update public.progress set state = '{}' where user_id = '00000000-0000-0000-0000-00000000000a';
-- These are not errors: Alice's row is simply invisible to Bob, so they change nothing (checked at the end).
update public.progress set user_id = '00000000-0000-0000-0000-00000000000b' where user_id = '00000000-0000-0000-0000-00000000000a';
insert into public.progress (user_id, state) values ('00000000-0000-0000-0000-00000000000b', '{"v":3}');
select pg_temp.check((select count(*) from public.progress) = 1, 'bob sees only his own row');

-- Someone not signed in sees and writes nothing.
reset role;
set role anon;
select set_config('request.jwt.claim.sub', '', false);
select pg_temp.must_fail($q$select * from public.progress$q$, 'anon reading');
select pg_temp.must_fail($q$insert into public.progress (user_id, state) values ('00000000-0000-0000-0000-00000000000a', '{}')$q$, 'anon writing');

-- Alice's progress came through Bob's attempts unchanged.
reset role;
select pg_temp.check((select state #>> '{skills,det2,stars}' from public.progress where user_id = '00000000-0000-0000-0000-00000000000a') = '3', 'alice''s row is unchanged and still hers');
select pg_temp.check((select count(*) from public.progress) = 2, 'one row each, nothing lost');
select 'row rules hold' as result;
