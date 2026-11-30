-- tanafus_individuals: personal (individual) accounts next to the organisation accounts.
-- Individuals sign up with e-mail + password (Supabase Auth). They never get app_metadata.role = 'admin',
-- so tn_is_admin() stays false for them. Everything they touch goes through the RPCs below.

-- one row per individual: display name and the contests they bought (null/empty = none)
create table if not exists public.tn_people (
  id      uuid primary key references auth.users(id) on delete cascade,
  name    text not null default '',
  games   jsonb not null default '[]'::jsonb,
  created timestamptz not null default now()
);
alter table public.tn_people enable row level security;
drop policy if exists tn_people_admin on public.tn_people;
create policy tn_people_admin on public.tn_people for all using ((select public.tn_is_admin())) with check ((select public.tn_is_admin()));

-- results: quick quiz and solo games
create table if not exists public.tn_scores (
  id    bigint generated always as identity primary key,
  uid   uuid not null references auth.users(id) on delete cascade,
  game  text not null,
  score int  not null,
  max   int,
  at    timestamptz not null default now()
);
create index if not exists tn_scores_uid_at on public.tn_scores (uid, at desc);
create index if not exists tn_scores_game on public.tn_scores (game, uid);
alter table public.tn_scores enable row level security;
drop policy if exists tn_scores_admin on public.tn_scores;
create policy tn_scores_admin on public.tn_scores for select using ((select public.tn_is_admin()));

-- orders may come from a signed-in individual
alter table public.orders add column if not exists uid uuid references auth.users(id) on delete set null;

-- the signed-in individual's own account (creates the row on first call)
create or replace function public.tn_me() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); nm text; r public.tn_people;
begin
  if u is null then return null; end if;
  select * into r from public.tn_people where id = u;
  if r.id is null then
    select left(trim(coalesce(raw_user_meta_data->>'name', '')), 40) into nm from auth.users where id = u;
    insert into public.tn_people(id, name) values (u, coalesce(nullif(nm, ''), 'لاعب')) on conflict (id) do nothing;
    select * into r from public.tn_people where id = u;
  end if;
  return jsonb_build_object(
    'name', r.name, 'games', r.games, 'since', r.created,
    'plays', (select count(*) from public.tn_scores where uid = u),
    'points', (select coalesce(sum(score), 0) from public.tn_scores where uid = u and game = 'quiz'),
    'best', (select coalesce(max(score), 0) from public.tn_scores where uid = u and game = 'quiz'),
    'recent', coalesce((select jsonb_agg(jsonb_build_object('game', game, 'score', score, 'max', max, 'at', at) order by at desc)
                        from (select game, score, max, at from public.tn_scores where uid = u order by at desc limit 12) s), '[]'::jsonb),
    'rank', (select rk from (select uid, rank() over (order by sum(score) desc) rk from public.tn_scores where game = 'quiz' group by uid) t where t.uid = u)
  );
end $$;

create or replace function public.tn_me_name(p_name text) returns text
language plpgsql security definer set search_path = '' as $$
declare nm text := left(regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g'), 40);
begin
  if auth.uid() is null then return 'auth'; end if;
  if length(nm) < 2 then return 'name'; end if;
  perform public.tn_me();
  update public.tn_people set name = nm where id = auth.uid();
  return 'ok';
end $$;

-- record a result (rate-limited; quiz scores are 0..10)
create or replace function public.tn_score(p_game text, p_score int, p_max int) returns text
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then return 'auth'; end if;
  if coalesce(p_game, '') !~ '^[a-z][a-z0-9-]{0,23}$' then return 'game'; end if;
  if p_score is null or p_score < 0 or p_score > 1000000 then return 'score'; end if;
  if p_game = 'quiz' and (p_score > 10 or coalesce(p_max, 10) <> 10) then return 'score'; end if;
  if (select count(*) from public.tn_scores where uid = u and at > now() - interval '1 hour') >= 60 then return 'limit'; end if;
  perform public.tn_me();
  insert into public.tn_scores(uid, game, score, max) values (u, p_game, p_score, p_max);
  return 'ok';
end $$;

-- leaderboard: quick-quiz points, all time or the last p_days days; names only
create or replace function public.tn_board(p_days int default null) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('name', p.name, 'points', t.pts, 'plays', t.n, 'me', t.uid = auth.uid()) order by t.pts desc, t.n asc), '[]'::jsonb)
  from (select uid, sum(score) pts, count(*) n from public.tn_scores
        where game = 'quiz' and (p_days is null or at > now() - make_interval(days => least(greatest(p_days, 1), 3650)))
        group by uid order by sum(score) desc, count(*) asc limit 20) t
  join public.tn_people p on p.id = t.uid
$$;

-- owner: list individuals and grant them contests
create or replace function public.tn_people_list() returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when not public.tn_is_admin() then null else coalesce((
    select jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'email', u.email, 'games', p.games, 'since', p.created,
      'plays', (select count(*) from public.tn_scores s where s.uid = p.id),
      'points', (select coalesce(sum(score), 0) from public.tn_scores s where s.uid = p.id and s.game = 'quiz')) order by p.created desc)
    from public.tn_people p join auth.users u on u.id = p.id), '[]'::jsonb) end
$$;

create or replace function public.tn_people_games(p_id uuid, p_games jsonb) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not public.tn_is_admin() then return 'auth'; end if;
  if jsonb_typeof(p_games) <> 'array' or jsonb_array_length(p_games) > 30 then return 'bad'; end if;
  update public.tn_people set games = p_games where id = p_id;
  return case when found then 'ok' else 'none' end;
end $$;

-- orders: remember which individual placed it
create or replace function public.tn_order(p jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare g jsonb := coalesce(p->'games', '[]'::jsonb);
begin
  if coalesce(p->>'plan','') not in ('one','five','all') then return 'bad'; end if;
  if jsonb_typeof(g) <> 'array' or jsonb_array_length(g) > 12 then return 'bad'; end if;
  if length(trim(coalesce(p->>'org',''))) < 2 or length(trim(coalesce(p->>'person',''))) < 2 then return 'bad'; end if;
  if coalesce(p->>'phone','') !~ '^\+?[0-9]{8,15}$' then return 'phone'; end if;
  if coalesce(p->>'email','') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then return 'email'; end if;
  if length(coalesce(p->>'logo','')) > 400000 then return 'logo'; end if;
  if (select count(*) from public.orders where at > now() - interval '1 hour') > 60 then return 'busy'; end if;
  insert into public.orders(plan, games, price, org, person, phone, email, logo, uid)
  values (p->>'plan', g, nullif(p->>'price','')::int, left(trim(p->>'org'),80), left(trim(p->>'person'),80),
          p->>'phone', left(lower(trim(p->>'email')),120), nullif(p->>'logo',''), auth.uid());
  return 'ok';
end $$;

revoke all on function public.tn_me() from public;
revoke all on function public.tn_me_name(text) from public;
revoke all on function public.tn_score(text, int, int) from public;
revoke all on function public.tn_board(int) from public;
revoke all on function public.tn_people_list() from public;
revoke all on function public.tn_people_games(uuid, jsonb) from public;
grant execute on function public.tn_me() to authenticated;
grant execute on function public.tn_me_name(text) to authenticated;
grant execute on function public.tn_score(text, int, int) to authenticated;
grant execute on function public.tn_board(int) to anon, authenticated;
grant execute on function public.tn_people_list() to authenticated;
grant execute on function public.tn_people_games(uuid, jsonb) to authenticated;
-- tanafus_individuals_anon_revoke: anon cannot call tn_me, tn_me_name, tn_score, tn_people_list, tn_people_games
revoke execute on function public.tn_me() from anon;
revoke execute on function public.tn_me_name(text) from anon;
revoke execute on function public.tn_score(text, int, int) from anon;
revoke execute on function public.tn_people_list() from anon;
revoke execute on function public.tn_people_games(uuid, jsonb) from anon;
