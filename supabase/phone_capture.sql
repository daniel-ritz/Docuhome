-- DocuHome: take a photo with the phone and send it straight to the open page on the computer.
-- Run once in Supabase → SQL Editor → New query → Run.
-- The computer (signed in) opens a capture code shown as a QR; the phone sends the photo with that code;
-- the computer picks it up and uploads/scans it as usual. Codes live 15 minutes; photos are deleted once picked up.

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
