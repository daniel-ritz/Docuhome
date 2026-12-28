-- DocuHome: warranty reminders by email (run in Supabase → SQL Editor → New query → Run).
-- Safe to run again. Once a day the database calls the `reminders` Edge Function, which emails
-- every user whose warranty or insurance ends within the number of days they chose.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- What was already sent, so each end date gets one email
create table if not exists public.reminder_log (
  user_id  uuid not null references auth.users(id) on delete cascade,
  item_id  text not null,
  kind     text not null,             -- 'warranty' or 'insurance'
  end_date date not null,
  sent_at  timestamptz not null default now(),
  primary key (user_id, item_id, kind, end_date)
);

-- One random token, created here, that proves a call to the function came from this database
create table if not exists public.reminder_job (
  id       boolean primary key default true check (id),
  token    text not null default gen_random_uuid()::text || gen_random_uuid()::text,
  last_run timestamptz
);
insert into public.reminder_job default values on conflict (id) do nothing;

alter table public.reminder_log enable row level security;   -- no policies: only the functions below
alter table public.reminder_job enable row level security;
revoke all on public.reminder_log, public.reminder_job from anon, authenticated;

-- A bad date in one product must not stop everyone's reminders
create or replace function public.reminder_date(p text) returns date
language plpgsql stable set search_path = public as $$
begin
  if p !~ '^\d{4}-\d{2}-\d{2}$' then return null; end if;
  return p::date;
exception when others then return null;
end $$;

-- Who should get an email today: one row per user, with all their dates together
create or replace function public.reminders_due(p_token text)
returns table(user_id uuid, email text, name text, items jsonb)
language plpgsql security definer set search_path = public as $$
declare v_today date := (now() at time zone 'Asia/Jerusalem')::date;
begin
  if not exists (select 1 from reminder_job j where j.token = p_token) then raise exception 'bad token'; end if;
  return query
    with people as (
      select u.id, u.email::text as mail, s.data->'profile'->>'name' as full_name,
             case when s.data->'notify'->>'days' ~ '^\d{1,2}$' then (s.data->'notify'->>'days')::int else 30 end as days
        from auth.users u left join settings s on s.user_id = u.id
       where u.email is not null and u.email <> ''
         and coalesce(s.data->'notify'->>'email', 'true') <> 'false'
    ), dates as (
      select i.user_id as uid, i.id as item_id, i.data->>'name' as item_name, k.kind, reminder_date(k.d) as end_date
        from items i
       cross join lateral (values ('warranty', i.data->>'warEnd'), ('insurance', i.data->>'insEnd')) as k(kind, d)
    )
    select p.id, p.mail, p.full_name,
           jsonb_agg(jsonb_build_object('item_id', d.item_id, 'name', d.item_name, 'kind', d.kind,
                                        'end_date', d.end_date, 'days', d.end_date - v_today) order by d.end_date)
      from people p join dates d on d.uid = p.id
     where d.end_date between v_today and v_today + p.days
       and not exists (select 1 from reminder_log l where l.user_id = p.id and l.item_id = d.item_id
                          and l.kind = d.kind and l.end_date = d.end_date)
     group by p.id, p.mail, p.full_name
     order by min(d.end_date);
end $$;

-- The function reports what it sent
create or replace function public.reminders_sent(p_token text, p_user uuid, p_items jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from reminder_job j where j.token = p_token) then raise exception 'bad token'; end if;
  insert into reminder_log(user_id, item_id, kind, end_date)
    select p_user, x->>'item_id', x->>'kind', (x->>'end_date')::date from jsonb_array_elements(p_items) x
    on conflict do nothing;
end $$;

-- Starts a run. The daily schedule calls it, and it can be run by hand: select public.reminders_run();
create or replace function public.reminders_run() returns text
language plpgsql security definer set search_path = public as $$
declare t text;
begin
  -- two runs at the same time would send the same email twice
  update reminder_job set last_run = now()
   where last_run is null or last_run < now() - interval '3 minutes' returning token into t;
  if t is null then return 'A run started less than 3 minutes ago. Wait and try again.'; end if;
  perform net.http_post(
    url := 'https://htojjxjphblseulagmqb.supabase.co/functions/v1/reminders',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-reminders-token', t),
    body := '{}'::jsonb,
    timeout_milliseconds := 150000);
  return 'started';
end $$;

-- Supabase may grant new functions to anon and authenticated by default, so both are named here
revoke all on function public.reminder_date(text), public.reminders_due(text),
  public.reminders_sent(text, uuid, jsonb), public.reminders_run() from public, anon, authenticated;
grant execute on function public.reminders_due(text), public.reminders_sent(text, uuid, jsonb) to service_role;

-- Every day at 06:00 UTC: 08:00 in Israel in winter, 09:00 in summer
select cron.schedule('docuhome-reminders', '0 6 * * *', 'select public.reminders_run()');
