-- تنافس — صانع الأهداف التربوية (TN-GOALS) — applied 2026-11-30 as migration tanafus_goals
-- The goals bank is extracted from the owner's reference books, so it is NOT kept in this public repo
-- and NOT readable by anon: it lives in public.goal_bank and is served only to a signed-in organisation
-- (org token from tn_login) or to the owner (admin JWT).

create table if not exists public.goal_bank (
  id      text primary key,            -- 'v1'
  data    jsonb not null,               -- {sources, domains, stages, goals:[...]}
  updated timestamptz not null default now()
);
alter table public.goal_bank enable row level security;
drop policy if exists goal_bank_admin on public.goal_bank;
create policy goal_bank_admin on public.goal_bank for all
  using ((select public.tn_is_admin())) with check ((select public.tn_is_admin()));

-- saved plans per organisation
create table if not exists public.goal_plans (
  acct    text primary key,
  items   jsonb not null default '[]'::jsonb,
  updated timestamptz not null default now()
);
alter table public.goal_plans enable row level security;
drop policy if exists goal_plans_admin on public.goal_plans;
create policy goal_plans_admin on public.goal_plans for select using ((select public.tn_is_admin()));

-- bank for an org token (presenter tokens allowed: false = any kind accepted by tn_tok_acct) or the owner
create or replace function public.tn_goals_bank(p_tok text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare a text := public.tn_tok_acct(coalesce(p_tok, ''), false);
begin
  if a is null and not public.tn_is_admin() then return null; end if;
  return (select data from public.goal_bank where id = 'v1');
end $$;

create or replace function public.tn_goal_plans_get(p_tok text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare a text := public.tn_tok_acct(p_tok, true);
begin
  if a is null then return null; end if;
  return coalesce((select items from public.goal_plans where acct = a), '[]'::jsonb);
end $$;

create or replace function public.tn_goal_plans_save(p_tok text, p_items jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare a text := public.tn_tok_acct(p_tok, true);
begin
  if a is null then return 'auth'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 200 or length(p_items::text) > 1500000 then return 'size'; end if;
  insert into public.goal_plans(acct, items, updated) values (a, p_items, now())
    on conflict (acct) do update set items = excluded.items, updated = now();
  return 'ok';
end $$;

revoke all on function public.tn_goals_bank(text) from public;
revoke all on function public.tn_goal_plans_get(text) from public;
revoke all on function public.tn_goal_plans_save(text, jsonb) from public;
grant execute on function public.tn_goals_bank(text) to anon, authenticated;
grant execute on function public.tn_goal_plans_get(text) to anon, authenticated;
grant execute on function public.tn_goal_plans_save(text, jsonb) to anon, authenticated;

-- The bank is stored as {"gz": base64(gzip(json))}; goals/index.html unpacks it in the browser.
-- Loaded 2026-11-30 (1,865 entries, 8 references). To update: build the JSON locally, gzip+base64 it and
--   insert into public.goal_bank(id, data) values ('v1', jsonb_build_object('gz', '<b64>'))
--   on conflict (id) do update set data = excluded.data, updated = now();
