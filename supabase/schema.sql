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

-- Posts: written only by the judge function (service role). Public for 24h once published.
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  quest_key text not null,
  quest_type text not null check (quest_type in ('drop','side')),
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
  kind text not null check (kind in ('shot','react')),
  amount int not null,
  day date not null default (now() at time zone 'Asia/Bahrain')::date,
  created_at timestamptz not null default now()
);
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

-- Row level security: clients can only touch their own rows.
alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.attempts enable row level security;
alter table public.aura enable row level security;
alter table public.reactions enable row level security;
alter table public.reports enable row level security;

drop policy if exists "profiles readable" on public.profiles;
create policy "profiles readable" on public.profiles for select to authenticated using (true);
drop policy if exists "own profile insert" on public.profiles;
create policy "own profile insert" on public.profiles for insert to authenticated with check (id = auth.uid());
drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists "own profile delete" on public.profiles;
create policy "own profile delete" on public.profiles for delete to authenticated using (id = auth.uid());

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
           p.total, p.comment, p.judge, p.created_at,
           pr.handle, pr.fareej, pr.pfp_path, pr.hue,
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
    'days', (select coalesce(jsonb_agg(d order by d desc), '[]'::jsonb) from (
              select distinct day as d from aura where user_id = auth.uid() and kind = 'shot'
              and day > (now() at time zone 'Asia/Bahrain')::date - 60) x)
  );
$$;

-- Publish a judged draft: makes it public and books the aura. Only works within 30 minutes of judging.
create or replace function public.publish_post(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare p posts;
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
  return jsonb_build_object('total', p.total);
end $$;

revoke all on function public.feed(), public.leaderboard(text, text), public.fareej_wars(), public.my_stats(), public.publish_post(uuid) from public, anon;
grant execute on function public.feed(), public.leaderboard(text, text), public.fareej_wars(), public.my_stats(), public.publish_post(uuid) to authenticated;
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
