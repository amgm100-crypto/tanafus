-- «خططي»: each registered organization keeps several goal plans (goals + programs + linked schedule).
-- The system admin (owner login) gets a plan space of its own too.
-- One row per plan. Reached only through the security-definer functions below, with the org's session token.
-- Replaces the unused single-row public.goal_plans (it held no rows).

drop function if exists public.tn_goal_plans_get(text);
drop function if exists public.tn_goal_plans_save(text, jsonb);
drop table if exists public.goal_plans;

create table if not exists public.goal_plan_docs (
  acct    text not null,
  id      text not null,
  title   text not null default '',
  meta    jsonb not null default '{}'::jsonb,
  data    jsonb not null default '{}'::jsonb,
  created timestamptz not null default now(),
  updated timestamptz not null default now(),
  primary key (acct, id)
);
alter table public.goal_plan_docs enable row level security;
drop policy if exists goal_plan_docs_admin on public.goal_plan_docs;
create policy goal_plan_docs_admin on public.goal_plan_docs for select using ((select public.tn_is_admin()));

-- whose plans: the org of the session token, or the signed-in system admin (own space: 'admin:<uid>')
create or replace function public.tn_plan_acct(p_tok text) returns text
language sql stable security definer set search_path = '' as $$
  select coalesce(public.tn_tok_acct(coalesce(p_tok, ''), true),
                  case when public.tn_is_admin() and auth.uid() is not null then 'admin:' || auth.uid()::text end)
$$;
revoke all on function public.tn_plan_acct(text) from public;

-- list (no plan bodies), newest first
create or replace function public.tn_plans_list(p_tok text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare a text := public.tn_plan_acct(p_tok);
begin
  if a is null then return null; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'title', title, 'meta', meta, 'updated', updated) order by updated desc)
                   from public.goal_plan_docs where acct = a), '[]'::jsonb);
end $$;

create or replace function public.tn_plan_get(p_tok text, p_id text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare a text := public.tn_plan_acct(p_tok);
begin
  if a is null then return null; end if;
  return (select jsonb_build_object('id', id, 'title', title, 'data', data, 'updated', updated)
          from public.goal_plan_docs where acct = a and id = p_id);
end $$;

-- create or update one plan: 'ok' | 'auth' | 'bad' | 'size' | 'limit'
create or replace function public.tn_plan_put(p_tok text, p_id text, p_title text, p_meta jsonb, p_data jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare a text := public.tn_plan_acct(p_tok);
begin
  if a is null then return 'auth'; end if;
  if p_id is null or p_id !~ '^[A-Za-z0-9_-]{6,40}$' then return 'bad'; end if;
  if jsonb_typeof(p_data) <> 'object' or jsonb_typeof(coalesce(p_meta, '{}'::jsonb)) <> 'object' then return 'bad'; end if;
  if length(p_data::text) > 800000 or length(coalesce(p_meta, '{}'::jsonb)::text) > 4000 then return 'size'; end if;
  if not exists (select 1 from public.goal_plan_docs where acct = a and id = p_id)
     and (select count(*) from public.goal_plan_docs where acct = a) >= 100 then return 'limit'; end if;
  insert into public.goal_plan_docs(acct, id, title, meta, data)
    values (a, p_id, left(coalesce(nullif(btrim(p_title), ''), 'خطة بدون عنوان'), 120), coalesce(p_meta, '{}'::jsonb), p_data)
    on conflict (acct, id) do update set title = excluded.title, meta = excluded.meta, data = excluded.data, updated = now();
  return 'ok';
end $$;

create or replace function public.tn_plan_del(p_tok text, p_id text) returns text
language plpgsql security definer set search_path = '' as $$
declare a text := public.tn_plan_acct(p_tok);
begin
  if a is null then return 'auth'; end if;
  delete from public.goal_plan_docs where acct = a and id = p_id;
  return 'ok';
end $$;

revoke all on function public.tn_plans_list(text) from public;
revoke all on function public.tn_plan_get(text, text) from public;
revoke all on function public.tn_plan_put(text, text, text, jsonb, jsonb) from public;
revoke all on function public.tn_plan_del(text, text) from public;
grant execute on function public.tn_plans_list(text) to anon, authenticated;
grant execute on function public.tn_plan_get(text, text) to anon, authenticated;
grant execute on function public.tn_plan_put(text, text, text, jsonb, jsonb) to anon, authenticated;
grant execute on function public.tn_plan_del(text, text) to anon, authenticated;
