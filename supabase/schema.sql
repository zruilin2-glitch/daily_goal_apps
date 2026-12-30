-- ═══════════════════════════════════════════════════════════
-- 每日目標怪獸：Supabase 資料庫設定
-- 用法：Supabase → SQL Editor → 整份貼上 → Run
-- 可以重複執行，不會刪掉資料。
-- ═══════════════════════════════════════════════════════════

-- ───────── 1. 資料表 ─────────
-- 每個帳號一筆。第一個註冊的人是主人（永遠 Premium，可以送朋友 Premium）
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 12),
  monster     jsonb not null default '{}'::jsonb,
  premium     boolean not null default false,
  is_owner    boolean not null default false,
  invite_code text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 16),
  created_at  timestamptz not null default now()
);
create unique index if not exists profiles_one_owner on public.profiles (is_owner) where is_owner;

create table if not exists public.goals (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 20),
  cat        text not null check (cat in ('water','sport','read','sleep','eat','mind','life')),
  freq       text not null check (freq in ('daily','weekly','days','once')),
  days       smallint[] not null default '{}' check (days <@ array[0,1,2,3,4,5,6]::smallint[]), -- 0 = 星期一
  total      numeric not null check (total > 0 and total <= 1000000000),
  unit       text not null default '' check (char_length(unit) <= 6),
  times      int not null check (times between 1 and 50),
  visible    boolean not null default true,   -- 好友看不看得到內容
  since      date not null,
  until      date,                            -- 刪除的那天；過去的紀錄還在
  created_at timestamptz not null default now(),
  unique (id, user_id)
);
create index if not exists goals_user on public.goals (user_id);

-- 每一次完成。amt 是實際的量，f 是當下佔目標的比例
create table if not exists public.logs (
  id      uuid primary key default gen_random_uuid(),
  goal_id uuid not null,
  user_id uuid not null default auth.uid(),
  date    date not null,
  ts      timestamptz not null default now(),
  amt     numeric not null check (amt > 0),
  f       numeric not null check (f > 0 and f <= 100),
  foreign key (goal_id, user_id) references public.goals (id, user_id) on delete cascade
);
create index if not exists logs_user_date on public.logs (user_id, date);
create index if not exists logs_goal on public.logs (goal_id);

-- 好友：一組兩個人只存一筆，a 的 id 比較小
create table if not exists public.friendships (
  a uuid not null references public.profiles(id) on delete cascade,
  b uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (a, b), check (a < b)
);
create index if not exists friendships_b on public.friendships (b);

create table if not exists public.purchases (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  item       text not null,
  price      int not null check (price > 0),
  created_at timestamptz not null default now(),
  primary key (user_id, item)
);

-- ───────── 2. 權限 ─────────
-- 自己的目標和紀錄可以直接讀寫；其他一律走下面的函式
alter table public.profiles    enable row level security;
alter table public.goals       enable row level security;
alter table public.logs        enable row level security;
alter table public.friendships enable row level security;
alter table public.purchases   enable row level security;

revoke all on public.profiles, public.goals, public.logs, public.friendships, public.purchases from anon, authenticated;
grant select on public.profiles, public.purchases to authenticated;
grant select, insert, update, delete on public.goals, public.logs to authenticated;

drop policy if exists "自己的帳號" on public.profiles;
create policy "自己的帳號" on public.profiles for select to authenticated using (id = (select auth.uid()));
drop policy if exists "自己的購買紀錄" on public.purchases;
create policy "自己的購買紀錄" on public.purchases for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "自己的目標" on public.goals;
create policy "自己的目標" on public.goals for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "自己的紀錄" on public.logs;
create policy "自己的紀錄" on public.logs for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- ───────── 3. 內部計算（App 不能直接呼叫）─────────
-- 每一次「達成」：同一期的比例加起來滿 1 的那一筆
create or replace function public._completions(p_user uuid)
returns table (goal_id uuid, cat text, freq text, visible boolean, date date)
language sql stable set search_path = '' as $$
  select x.goal_id, x.cat, x.freq, x.visible, x.date from (
    select l.goal_id, g.cat, g.freq, g.visible, l.date, l.f,
      sum(l.f) over (partition by l.goal_id, case when g.freq = 'weekly' then date_trunc('week', l.date::timestamp)::date else l.date end
                     order by l.date, l.ts, l.id rows unbounded preceding) as s
    from public.logs l join public.goals g on g.id = l.goal_id
    where l.user_id = p_user
  ) x where x.s >= 0.999999 and x.s - x.f < 0.999999;
$$;

-- 經驗值、等級、金幣。規則要和 public/model.js 的 RULE 一樣
create or replace function public._stats(p_user uuid, out xp int, out level int, out coins int)
language plpgsql stable set search_path = '' as $$
declare earned int; rest int;
begin
  select coalesce(sum(least(60, d.x)), 0), coalesce(sum(least(6, d.c)), 0) into xp, earned from (
    select sum(case when c.freq = 'weekly' then 30 else 10 end) x, sum(case when c.freq = 'weekly' then 3 else 1 end) c
    from public._completions(p_user) c group by c.date) d;
  level := 1; rest := xp;
  while rest >= 20 + 10 * (level - 1) loop rest := rest - (20 + 10 * (level - 1)); level := level + 1; end loop;
  coins := earned + 5 * (level - 1) - coalesce((select sum(p.price) from public.purchases p where p.user_id = p_user), 0);
end $$;

-- 商店價格。要和 public/monster.js 的 SHOP 一樣
create or replace function public._shop_price(p_item text) returns int language sql immutable set search_path = '' as $$
  select case p_item
    when 'hat:chef' then 20 when 'hat:pirate' then 25 when 'hat:cake' then 30 when 'hat:ramen' then 30
    when 'glasses:star' then 15 when 'neck:bib' then 10 when 'neck:medal' then 20
    when 'bg:beach' then 20 when 'bg:sakura' then 25 when 'bg:nightmarket' then 30 when 'bg:ramenshop' then 30 when 'bg:space' then 40 end;
$$;

create or replace function public._is_friend(p_a uuid, p_b uuid) returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from public.friendships where a = least(p_a, p_b) and b = greatest(p_a, p_b));
$$;

-- ───────── 4. App 用的函式 ─────────
-- 註冊或第一次登入時建立帳號資料；第一個人成為主人
create or replace function public.init_profile(p_name text) returns public.profiles
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); r public.profiles;
begin
  if me is null then raise exception '請先登入'; end if;
  perform pg_advisory_xact_lock(hashtext('goal-monster-owner'));
  select * into r from public.profiles where id = me;
  if found then return r; end if;
  insert into public.profiles (id, name, is_owner, premium)
    select me, left(coalesce(nullif(trim(p_name), ''), '新朋友'), 12), o.first, o.first
    from (select not exists (select 1 from public.profiles where is_owner) as first) o
    returning * into r;
  return r;
end $$;

create or replace function public.rename_me(p_name text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if char_length(trim(coalesce(p_name, ''))) not between 1 and 12 then raise exception '名字要 1 到 12 個字'; end if;
  update public.profiles set name = trim(p_name) where id = auth.uid();
end $$;

-- 儲存怪獸造型：沒買的服飾不能穿，沒有 Premium 不能換上 Premium 造型（已經穿著的可以留著）
create or replace function public.save_monster(p_monster jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare me public.profiles; k text; v text; m jsonb := '{}'::jsonb;
begin
  select * into me from public.profiles where id = auth.uid();
  if not found then raise exception '請先登入'; end if;
  if char_length(trim(coalesce(p_monster->>'name', ''))) not between 1 and 12 then raise exception '怪獸的名字要 1 到 12 個字'; end if;
  m := jsonb_build_object('name', trim(p_monster->>'name'));
  foreach k in array array['shape','color','eyes','mouth','horns','ears','pattern','tail','effect','hat','glasses','headphones','neck','bg'] loop
    v := p_monster->>k; continue when v is null;
    if v !~ '^[a-z]{1,20}$' then raise exception '造型資料不正確'; end if;
    if public._shop_price(k || ':' || v) is not null and not exists (select 1 from public.purchases where user_id = me.id and item = k || ':' || v) then
      raise exception '這件服飾還沒買'; end if;
    if not me.premium and v is distinct from me.monster->>k and (
         (k = 'shape' and v in ('chubby','bun','pudding','mochi','jelly')) or (k = 'color' and v in ('gold','rainbow','sunset','ocean','galaxy'))
         or (k in ('tail','effect') and v <> 'none')) then raise exception '這個造型要 Premium 才能用'; end if;
    m := m || jsonb_build_object(k, v);
  end loop;
  update public.profiles set monster = m where id = me.id;
end $$;

-- 買東西：伺服器檢查餘額，重複按不會重複扣
create or replace function public.buy_item(p_item text) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); price int := public._shop_price(p_item); bal int;
begin
  if price is null then raise exception '沒有這個商品'; end if;
  perform 1 from public.profiles where id = me for update;
  if not found then raise exception '請先登入'; end if;
  if exists (select 1 from public.purchases where user_id = me and item = p_item) then return; end if;
  select s.coins into bal from public._stats(me) s;
  if bal < price then raise exception '金幣不夠'; end if;
  insert into public.purchases (user_id, item, price) values (me, p_item, price);
end $$;

-- 邀請：看是誰邀請的、接受邀請、換新連結、解除好友
create or replace function public.get_invite(p_code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', p.name, 'monster', p.monster, 'me', p.id = auth.uid(), 'friend', public._is_friend(p.id, auth.uid()))
  from public.profiles p where p.invite_code = p_code and auth.uid() is not null;
$$;
create or replace function public.accept_invite(p_code text) returns text
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); other public.profiles;
begin
  if not exists (select 1 from public.profiles where id = me) then raise exception '請先登入'; end if;
  select * into other from public.profiles where invite_code = p_code;
  if not found then raise exception '這個邀請連結已經失效'; end if;
  if other.id = me then raise exception '這是你自己的邀請連結'; end if;
  insert into public.friendships (a, b) values (least(me, other.id), greatest(me, other.id)) on conflict do nothing;
  return other.name;
end $$;
create or replace function public.reset_invite() returns text
language sql security definer set search_path = '' as $$
  update public.profiles set invite_code = substr(replace(gen_random_uuid()::text, '-', ''), 1, 16) where id = auth.uid() returning invite_code;
$$;
create or replace function public.remove_friend(p_friend uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.friendships where a = least(auth.uid(), p_friend) and b = greatest(auth.uid(), p_friend);
$$;

-- 送出或收回 Premium：只有主人可以，而且要是好友
create or replace function public.set_premium(p_friend uuid, p_on boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and is_owner) then raise exception '只有主人可以送 Premium'; end if;
  if not public._is_friend(auth.uid(), p_friend) then raise exception '要先成為好友'; end if;
  update public.profiles set premium = p_on where id = p_friend and not is_owner;
end $$;

-- 好友狀況。私人目標的名稱、類型、量都不會傳出去，只傳次數
-- p_today 是手機上的日期（時區不同時才會對），只接受前後一天
create or replace function public.get_friends(p_today date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid(); t date := p_today; wk date; out jsonb := '[]'::jsonb; u record; s record;
  dts date[]; streak int; k date; week jsonb; cats jsonb; gs jsonb;
begin
  if me is null then raise exception '請先登入'; end if;
  if t is null or abs(t - (now() at time zone 'utc')::date) > 1 then t := (now() at time zone 'utc')::date; end if;
  wk := date_trunc('week', t::timestamp)::date;
  for u in select p.* from public.friendships f join public.profiles p on p.id = case when f.a = me then f.b else f.a end
           where me in (f.a, f.b) order by f.created_at loop
    select * into s from public._stats(u.id);
    -- 連續天數：今天還沒達成就從昨天算
    select coalesce(array_agg(distinct c.date), '{}') into dts from public._completions(u.id) c;
    k := case when t = any(dts) then t else t - 1 end; streak := 0;
    while k = any(dts) loop streak := streak + 1; k := k - 1; end loop;
    -- 怪獸的變化只看公開的目標，才不會透露私人目標的類型
    select coalesce(jsonb_object_agg(x.cat, x.n), '{}') into cats from (
      select c.cat, case when count(*) >= 20 then 20 when count(*) >= 5 then 5 else 0 end n
      from public._completions(u.id) c where c.visible group by c.cat) x;
    -- 最近七天，每天達成幾成（每週累積和臨時任務不算）
    select jsonb_agg(round(coalesce(d.r, 0), 2) order by d.day) into week from (
      select day, (select avg(case when coalesce((select sum(l.f) from public.logs l where l.goal_id = g.id and l.date = day), 0) >= 0.999999 then 1 else 0 end)
                   from public.goals g where g.user_id = u.id and g.freq in ('daily','days') and g.since <= day and (g.until is null or g.until > day)
                     and (g.freq = 'daily' or (extract(isodow from day)::int - 1)::smallint = any(g.days))) r
      from (select t - i as day from generate_series(0, 6) i) q) d;
    select coalesce(jsonb_agg(jsonb_build_object(
        'visible', g.visible, 'freq', g.freq, 'times', g.times,
        'done', least(g.times, floor(p.f * g.times + 0.000001)),
        'name', case when g.visible then g.name else '' end, 'cat', case when g.visible then g.cat else 'life' end,
        'days', case when g.visible then to_jsonb(g.days) else '[]' end, 'total', case when g.visible then g.total else g.times end,
        'unit', case when g.visible then g.unit else '' end) order by g.created_at), '[]') into gs
      from public.goals g cross join lateral (
        select coalesce(sum(l.f), 0) f from public.logs l where l.goal_id = g.id
          and case when g.freq = 'weekly' then l.date between wk and wk + 6 else l.date = t end) p
      where g.user_id = u.id and g.until is null and case g.freq
        when 'once' then g.since = t when 'days' then g.since <= t and (extract(isodow from t)::int - 1)::smallint = any(g.days) else g.since <= t end;
    out := out || jsonb_build_object('id', u.id, 'who', u.name, 'monster', u.monster, 'premium', u.premium, 'level', s.level,
      'streak', streak, 'cats', cats, 'week', week, 'goals', gs);
  end loop;
  return out;
end $$;

-- ───────── 5. 誰可以呼叫函式 ─────────
revoke execute on function public._completions(uuid), public._stats(uuid), public._shop_price(text), public._is_friend(uuid, uuid),
  public.init_profile(text), public.rename_me(text), public.save_monster(jsonb), public.buy_item(text), public.get_invite(text), public.accept_invite(text),
  public.reset_invite(), public.remove_friend(uuid), public.set_premium(uuid, boolean), public.get_friends(date) from public, anon, authenticated;
grant execute on function public.init_profile(text), public.rename_me(text), public.save_monster(jsonb), public.buy_item(text), public.get_invite(text),
  public.accept_invite(text), public.reset_invite(), public.remove_friend(uuid), public.set_premium(uuid, boolean), public.get_friends(date) to authenticated;

select '資料庫設定完成' as "結果";
