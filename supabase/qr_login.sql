-- DocuHome: QR login (like WhatsApp Web). Run once in Supabase → SQL Editor → New query → Run.
-- The computer shows a QR with a one-time code; the phone approves (Face ID or password);
-- the computer picks up a fresh login for that user. Codes live 3 minutes and are used once.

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
