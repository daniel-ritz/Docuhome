-- DocuHome: Supabase schema (run once in Supabase → SQL Editor → New query → Run)
-- Each user sees only their own rows and files (Row Level Security).

-- Products: one row per product; the product fields live in `data` (same shape the app already uses)
create table if not exists public.items (
  id         text primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists items_user_idx on public.items(user_id);

-- Per-user settings: profile, reminder preferences
create table if not exists public.settings (
  user_id    uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Let signed-in users reach the tables (Row Level Security below still limits them to their own rows).
-- Needed when "Grant API access to new tables automatically" was off when the project was created.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.items, public.settings to authenticated;

alter table public.items    enable row level security;
alter table public.settings enable row level security;

drop policy if exists "own items" on public.items;
create policy "own items" on public.items
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "own settings" on public.settings;
create policy "own settings" on public.settings
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Private bucket for receipts and documents; files are stored under <user_id>/...
insert into storage.buckets (id, name, public)
values ('docs', 'docs', false)
on conflict (id) do nothing;

drop policy if exists "own files read"   on storage.objects;
drop policy if exists "own files write"  on storage.objects;
drop policy if exists "own files delete" on storage.objects;
create policy "own files read" on storage.objects for select to authenticated
  using (bucket_id = 'docs' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own files write" on storage.objects for insert to authenticated
  with check (bucket_id = 'docs' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own files delete" on storage.objects for delete to authenticated
  using (bucket_id = 'docs' and (storage.foldername(name))[1] = auth.uid()::text);

-- QR login: see qr_login.sql (same SQL)

create table if not exists public.qr_logins (
  code          text primary key,
  poll          text not null,           -- second secret that only the computer knows (not in the QR)
  refresh_token text,
  created_at    timestamptz not null default now()
);
alter table public.qr_logins enable row level security;   -- no policies: only the functions below can touch it
revoke all on public.qr_logins from anon, authenticated;

-- computer: register a new code
create or replace function public.qr_start(p_code text, p_poll text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if length(p_code) < 20 or length(p_poll) < 20 then raise exception 'bad code'; end if;
  delete from qr_logins where created_at < now() - interval '10 minutes';
  insert into qr_logins(code, poll) values (p_code, p_poll);
end $$;

-- phone (signed in): approve the code
create or replace function public.qr_approve(p_code text, p_refresh text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return false; end if;
  update qr_logins set refresh_token = p_refresh
   where code = p_code and refresh_token is null and created_at > now() - interval '3 minutes';
  return found;
end $$;

-- computer: pick up the approval once (needs both secrets)
create or replace function public.qr_take(p_code text, p_poll text) returns text
language plpgsql security definer set search_path = public as $$
declare t text;
begin
  delete from qr_logins
   where code = p_code and poll = p_poll and refresh_token is not null
         and created_at > now() - interval '5 minutes'
  returning refresh_token into t;
  return t;
end $$;

revoke all on function public.qr_start(text, text), public.qr_approve(text, text), public.qr_take(text, text) from public;
grant execute on function public.qr_start(text, text), public.qr_take(text, text) to anon, authenticated;
grant execute on function public.qr_approve(text, text) to authenticated;

-- Phone capture: see phone_capture.sql (same SQL)
create table if not exists public.cap_codes (
  code       text primary key,
  poll       text not null,            -- second secret that only the computer knows (not in the QR)
  user_id    uuid not null default auth.uid(),
  created_at timestamptz not null default now()
);
create table if not exists public.cap_photos (
  id         bigserial primary key,
  code       text not null references public.cap_codes(code) on delete cascade,
  mime       text not null,
  data       text not null,            -- base64 image (compressed on the phone, ~300KB)
  created_at timestamptz not null default now()
);
alter table public.cap_codes  enable row level security;   -- no policies: only the functions below
alter table public.cap_photos enable row level security;
revoke all on public.cap_codes, public.cap_photos from anon, authenticated;

-- computer (signed in): open a capture code
create or replace function public.cap_start(p_code text, p_poll text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if length(p_code) < 20 or length(p_poll) < 20 then raise exception 'bad code'; end if;
  delete from cap_codes where created_at < now() - interval '30 minutes';
  insert into cap_codes(code, poll) values (p_code, p_poll);
end $$;

-- phone: send one photo
create or replace function public.cap_send(p_code text, p_mime text, p_data text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if p_mime not in ('image/jpeg','image/png','image/webp') or length(p_data) > 4000000 then return false; end if;
  if not exists (select 1 from cap_codes where code = p_code and created_at > now() - interval '15 minutes') then return false; end if;
  if (select count(*) from cap_photos where code = p_code) >= 5 then return false; end if;
  insert into cap_photos(code, mime, data) values (p_code, p_mime, p_data);
  return true;
end $$;

-- computer: pick up the photos (needs both secrets and the same user)
create or replace function public.cap_take(p_code text, p_poll text) returns table(mime text, data text)
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from cap_codes c where c.code = p_code and c.poll = p_poll and c.user_id = auth.uid()) then return; end if;
  return query
    with d as (delete from cap_photos p where p.code = p_code returning p.mime as m, p.data as b)
    select d.m, d.b from d;
end $$;

revoke all on function public.cap_start(text,text), public.cap_send(text,text,text), public.cap_take(text,text) from public;
grant execute on function public.cap_start(text,text), public.cap_take(text,text) to authenticated;
grant execute on function public.cap_send(text,text,text) to anon, authenticated;
