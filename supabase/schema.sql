-- Lagta database schema.
-- Run this once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- It is safe to run again: it creates what is missing and replaces the functions.

create extension if not exists pgcrypto;

-- Profiles: one per signed-in player. Only the area is public, never a location.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  handle text not null unique check (handle ~ '^[a-z0-9._]{3,16}$'),
  fareej text not null check (fareej in ('A''Ali','Adliya','Amwaj','Budaiya','Busaiteen','Diyar','Galali','Hamad Town','Hidd','Isa Town','Janabiya','Juffair','Manama','Muharraq','Riffa','Saar','Sanad','Seef','Sitra','Tubli','Zallaq')),
  pfp_path text check (pfp_path is null or length(pfp_path) < 200),
  hue int not null default 0 check (hue between 0 and 359),
  created_at timestamptz not null default now()
);
-- Duos: two players paired with an invite code. Set only through the duo_* functions below.
alter table public.profiles add column if not exists partner uuid references public.profiles(id) on delete set null;
alter table public.profiles add column if not exists duo_code text unique;
alter table public.profiles add column if not exists duo_since timestamptz;

-- Posts: written only by the judge function (service role). Public for 24h once published.
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  quest_key text not null,
  quest_type text not null,
  prompt text not null,
  caption text not null default '' check (length(caption) <= 80),
  image_path text not null,
  funny int not null,
  creative int not null,
  aesthetic int not null,
  on_prompt real not null,
  mult real not null,
  speed int not null default 0,
  streak int not null default 0,
  fmul real not null default 1,
  total int not null,
  comment text not null default '',
  judge text not null,
  published boolean not null default false,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.posts add column if not exists duo_with uuid references public.profiles(id) on delete set null;
alter table public.posts drop constraint if exists posts_quest_type_check;
alter table public.posts add constraint posts_quest_type_check check (quest_type in ('drop','side','duo'));
create unique index if not exists posts_one_per_quest on public.posts(user_id, quest_key) where published;
create index if not exists posts_live on public.posts(created_at) where published;

-- Judge attempts per quest (max 3), so nobody re-rolls scores forever.
create table if not exists public.attempts (
  user_id uuid not null references public.profiles(id) on delete cascade,
  quest_key text not null,
  n int not null default 0,
  primary key (user_id, quest_key)
);

-- Aura ledger: kept forever, even after the photos vanish.
create table if not exists public.aura (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid,
  kind text not null,
  amount int not null,
  day date not null default (now() at time zone 'Asia/Bahrain')::date,
  created_at timestamptz not null default now()
);
alter table public.aura drop constraint if exists aura_kind_check;
alter table public.aura add constraint aura_kind_check check (kind in ('shot','react','duo'));
create index if not exists aura_day on public.aura(day);
create index if not exists aura_user on public.aura(user_id);

create table if not exists public.reactions (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  emoji text not null check (emoji in ('😂','🔥','🎨','💀')),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id, emoji)
);

create table if not exists public.reports (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null default '' check (length(reason) <= 200),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- Phones that turned on Drop alerts (Web Push subscriptions).
create table if not exists public.push_subs (
  endpoint text primary key check (endpoint ~ '^https://' and length(endpoint) < 1000),
  user_id uuid not null references public.profiles(id) on delete cascade,
  p256dh text not null check (length(p256dh) < 200),
  auth text not null check (length(auth) < 100),
  created_at timestamptz not null default now()
);
create index if not exists push_subs_user on public.push_subs(user_id);

-- Server-only bookkeeping: the push signing key and which alerts went out. No client access at all.
create table if not exists public.app_secrets (key text primary key, value text not null);
create table if not exists public.alerts_sent (key text primary key, sent_at timestamptz not null default now());

-- Row level security: clients can only touch their own rows.
alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.attempts enable row level security;
alter table public.aura enable row level security;
alter table public.reactions enable row level security;
alter table public.reports enable row level security;
alter table public.push_subs enable row level security;
alter table public.app_secrets enable row level security;
alter table public.alerts_sent enable row level security;

drop policy if exists "profiles readable" on public.profiles;
create policy "profiles readable" on public.profiles for select to authenticated using (true);
drop policy if exists "own profile insert" on public.profiles;
create policy "own profile insert" on public.profiles for insert to authenticated with check (id = auth.uid());
drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists "own profile delete" on public.profiles;
create policy "own profile delete" on public.profiles for delete to authenticated using (id = auth.uid());

-- Players may only set these profile columns themselves; partner and duo code go through the duo functions.
revoke insert, update on public.profiles from anon, authenticated;
grant insert (id, handle, fareej, pfp_path, hue) on public.profiles to authenticated;
grant update (handle, fareej, pfp_path) on public.profiles to authenticated;

drop policy if exists "own push sub insert" on public.push_subs;
create policy "own push sub insert" on public.push_subs for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "own push sub read" on public.push_subs;
create policy "own push sub read" on public.push_subs for select to authenticated using (user_id = auth.uid());
drop policy if exists "own push sub delete" on public.push_subs;
create policy "own push sub delete" on public.push_subs for delete to authenticated using (user_id = auth.uid());
revoke all on public.app_secrets, public.alerts_sent from anon, authenticated;

drop policy if exists "posts readable" on public.posts;
create policy "posts readable" on public.posts for select to authenticated
  using (user_id = auth.uid() or (published and not hidden and created_at > now() - interval '24 hours'));
drop policy if exists "own post delete" on public.posts;
create policy "own post delete" on public.posts for delete to authenticated using (user_id = auth.uid());

drop policy if exists "reactions readable" on public.reactions;
create policy "reactions readable" on public.reactions for select to authenticated using (true);
drop policy if exists "own reaction insert" on public.reactions;
create policy "own reaction insert" on public.reactions for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "own reaction delete" on public.reactions;
create policy "own reaction delete" on public.reactions for delete to authenticated using (user_id = auth.uid());

drop policy if exists "own report insert" on public.reports;
create policy "own report insert" on public.reports for insert to authenticated with check (user_id = auth.uid());

-- Reactions give the poster +2 aura each, up to +100 per post.
create or replace function public.on_reaction() returns trigger
language plpgsql security definer set search_path = public as $$
declare owner uuid; got int;
begin
  if tg_op = 'INSERT' then
    select user_id into owner from posts where id = new.post_id and published;
    if owner is null or owner = new.user_id then return new; end if;
    select coalesce(sum(amount), 0) into got from aura where post_id = new.post_id and kind = 'react';
    if got < 100 then insert into aura(user_id, post_id, kind, amount) values (owner, new.post_id, 'react', 2); end if;
    return new;
  else
    select user_id into owner from posts where id = old.post_id;
    if owner is null or owner = old.user_id then return old; end if;
    select coalesce(sum(amount), 0) into got from aura where post_id = old.post_id and kind = 'react';
    if got > 0 then insert into aura(user_id, post_id, kind, amount) values (owner, old.post_id, 'react', -2); end if;
    return old;
  end if;
end $$;
drop trigger if exists reactions_aura on public.reactions;
create trigger reactions_aura after insert or delete on public.reactions for each row execute function public.on_reaction();

-- Three reports hide a post until someone reviews it in the Table Editor.
create or replace function public.on_report() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from reports where post_id = new.post_id) >= 3 then
    update posts set hidden = true where id = new.post_id;
  end if;
  return new;
end $$;
drop trigger if exists reports_hide on public.reports;
create trigger reports_hide after insert on public.reports for each row execute function public.on_report();

-- Feed: published posts from the last 24 hours with reaction counts.
create or replace function public.feed() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(to_jsonb(t) order by t.created_at desc), '[]'::jsonb) from (
    select p.id, p.user_id, p.prompt, p.caption, p.image_path, p.funny, p.creative, p.aesthetic,
           p.total, p.comment, p.judge, p.created_at, p.quest_type,
           pr.handle, pr.fareej, pr.pfp_path, pr.hue,
           (select d.handle from profiles d where d.id = p.duo_with) as duo_handle,
           (select coalesce(jsonb_object_agg(x.emoji, x.c), '{}'::jsonb)
              from (select r.emoji, count(*) c from reactions r where r.post_id = p.id group by r.emoji) x) as reacts,
           (select coalesce(jsonb_agg(r.emoji), '[]'::jsonb) from reactions r where r.post_id = p.id and r.user_id = auth.uid()) as mine
    from posts p join profiles pr on pr.id = p.user_id
    where p.published and not p.hidden and p.created_at > now() - interval '24 hours'
      and not exists (select 1 from reports rp where rp.post_id = p.id and rp.user_id = auth.uid())
    order by p.created_at desc
    limit 200
  ) t;
$$;

-- Leaderboard: top 100 plus the caller's own row. Scope 'today' or 'all', optional area.
create or replace function public.leaderboard(p_scope text, p_area text default null) returns jsonb
language sql stable security definer set search_path = public as $$
  with totals as (
    select a.user_id, sum(a.amount)::int as pts from aura a
    where p_scope = 'all' or a.day = (now() at time zone 'Asia/Bahrain')::date
    group by a.user_id
  ), ranked as (
    select pr.id as user_id, pr.handle, pr.fareej, pr.pfp_path, pr.hue, t.pts,
           rank() over (order by t.pts desc) as rk
    from totals t join profiles pr on pr.id = t.user_id
    where p_area is null or pr.fareej = p_area
  )
  select jsonb_build_object(
    'top', coalesce((select jsonb_agg(to_jsonb(r) order by r.rk, r.handle) from (select * from ranked order by rk, handle limit 100) r), '[]'::jsonb),
    'me', (select to_jsonb(r) from ranked r where r.user_id = auth.uid())
  );
$$;

create or replace function public.fareej_wars() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(to_jsonb(t) order by t.pts desc), '[]'::jsonb) from (
    select pr.fareej, sum(a.amount)::int as pts
    from aura a join profiles pr on pr.id = a.user_id
    group by pr.fareej
  ) t;
$$;

-- The caller's stats: total aura, today, best shot, and the days they posted (for streaks).
create or replace function public.my_stats() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'aura', (select coalesce(sum(amount), 0) from aura where user_id = auth.uid()),
    'today', (select coalesce(sum(amount), 0) from aura where user_id = auth.uid() and day = (now() at time zone 'Asia/Bahrain')::date),
    'best', (select coalesce(max(amount), 0) from aura where user_id = auth.uid() and kind = 'shot'),
    'duo', (select jsonb_build_object('handle', d.handle, 'fareej', d.fareej, 'pfp_path', d.pfp_path, 'hue', d.hue, 'since', me.duo_since,
              'posted', exists (select 1 from posts x where x.user_id = d.id and x.published
                                and x.quest_key = to_char(now() at time zone 'Asia/Bahrain', 'YYYY-MM-DD') || ':duo'))
            from profiles me join profiles d on d.id = me.partner where me.id = auth.uid()),
    'days', (select coalesce(jsonb_agg(d order by d desc), '[]'::jsonb) from (
              select distinct day as d from aura where user_id = auth.uid() and kind = 'shot'
              and day > (now() at time zone 'Asia/Bahrain')::date - 60) x)
  );
$$;

-- Publish a judged draft: makes it public and books the aura. Only works within 30 minutes of judging.
create or replace function public.publish_post(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare p posts; mate posts; synced boolean := false;
begin
  select * into p from posts where id = p_id and user_id = auth.uid() for update;
  if not found then raise exception 'not_found'; end if;
  if p.published then return jsonb_build_object('total', p.total); end if;
  if p.created_at < now() - interval '30 minutes' then raise exception 'expired'; end if;
  if exists (select 1 from posts where user_id = p.user_id and quest_key = p.quest_key and published) then
    raise exception 'already_posted';
  end if;
  update posts set published = true, created_at = now() where id = p_id;
  insert into aura(user_id, post_id, kind, amount) values (p.user_id, p.id, 'shot', p.total);
  -- Duo sync: when both partners have posted today's duo quest, each gets +100.
  if p.quest_type = 'duo' then
    select x.* into mate from posts x join profiles me on me.id = p.user_id
      where me.partner = p.duo_with and x.user_id = p.duo_with and x.duo_with = p.user_id
        and x.quest_key = p.quest_key and x.published;
    if found then
      insert into aura(user_id, post_id, kind, amount) values (p.user_id, p.id, 'duo', 100), (mate.user_id, mate.id, 'duo', 100);
      synced := true;
    end if;
  end if;
  return jsonb_build_object('total', p.total, 'synced', synced);
end $$;

-- Duos. A code invites a partner; each player has at most one partner at a time.
create or replace function public.duo_code() returns text
language plpgsql security definer set search_path = public as $$
declare c text;
begin
  select duo_code into c from profiles where id = auth.uid();
  if c is not null then return c; end if;
  if not exists (select 1 from profiles where id = auth.uid()) then raise exception 'no_profile'; end if;
  loop
    c := (select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1), '') from generate_series(1, 6));
    begin
      update profiles set duo_code = c where id = auth.uid();
      return c;
    exception when unique_violation then null;
    end;
  end loop;
end $$;

create or replace function public.duo_join(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me profiles; them profiles;
begin
  select * into me from profiles where id = auth.uid() for update;
  if not found then raise exception 'no_profile'; end if;
  select * into them from profiles where duo_code = upper(trim(p_code)) for update;
  if not found then raise exception 'bad_code'; end if;
  if them.id = me.id then raise exception 'own_code'; end if;
  if me.partner = them.id then return jsonb_build_object('handle', them.handle); end if;
  if me.partner is not null then raise exception 'you_have_duo'; end if;
  if them.partner is not null then raise exception 'they_have_duo'; end if;
  update profiles set partner = them.id, duo_since = now() where id = me.id;
  update profiles set partner = me.id, duo_since = now(), duo_code = null where id = them.id;
  return jsonb_build_object('handle', them.handle);
end $$;

create or replace function public.duo_leave() returns void
language plpgsql security definer set search_path = public as $$
begin
  update profiles set partner = null, duo_since = null
    where id = auth.uid() or partner = auth.uid();
end $$;

revoke all on function public.feed(), public.leaderboard(text, text), public.fareej_wars(), public.my_stats(), public.publish_post(uuid),
  public.duo_code(), public.duo_join(text), public.duo_leave() from public, anon;
grant execute on function public.feed(), public.leaderboard(text, text), public.fareej_wars(), public.my_stats(), public.publish_post(uuid),
  public.duo_code(), public.duo_join(text), public.duo_leave() to authenticated;
revoke all on function public.on_reaction(), public.on_report() from public, anon, authenticated;

-- Photo storage. Files sit in a folder named after the user's id.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('shots', 'shots', true, 3145728, array['image/jpeg']),
       ('pfps', 'pfps', true, 1048576, array['image/jpeg'])
on conflict (id) do nothing;

drop policy if exists "lagta upload own" on storage.objects;
create policy "lagta upload own" on storage.objects for insert to authenticated
  with check (bucket_id in ('shots', 'pfps') and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "lagta read own" on storage.objects;
create policy "lagta read own" on storage.objects for select to authenticated
  using (bucket_id in ('shots', 'pfps') and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "lagta delete own" on storage.objects;
create policy "lagta delete own" on storage.objects for delete to authenticated
  using (bucket_id in ('shots', 'pfps') and (storage.foldername(name))[1] = auth.uid()::text);
