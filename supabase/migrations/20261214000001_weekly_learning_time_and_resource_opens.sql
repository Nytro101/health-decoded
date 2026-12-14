-- Real weekly activity for the Journey page:
--   * active time in the app, measured by the browser and recorded in small capped slices
--   * every opening of a trusted resource, not only the first one

create table public.user_learning_time_days (
  user_id pg_catalog.uuid not null references auth.users(id) on delete cascade,
  activity_date pg_catalog.date not null,
  active_seconds pg_catalog.int4 not null default 0,
  last_recorded_at pg_catalog.timestamptz not null default pg_catalog.now(),
  constraint user_learning_time_days_pkey primary key (user_id, activity_date),
  constraint user_learning_time_days_seconds_valid
    check (active_seconds between 0 and 86400)
);

alter table public.user_learning_time_days enable row level security;

create policy "users read own learning time"
on public.user_learning_time_days for select to authenticated
using (user_id = auth.uid());

grant select on public.user_learning_time_days to authenticated;
revoke insert, update, delete on public.user_learning_time_days from authenticated;
revoke all on public.user_learning_time_days from anon;

create or replace function public.record_learning_time(p_seconds pg_catalog.int4)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id pg_catalog.uuid := auth.uid();
  v_timezone pg_catalog.text;
  v_now pg_catalog.timestamptz := pg_catalog.clock_timestamp();
  v_last pg_catalog.timestamptz;
  v_seconds pg_catalog.int4;
  v_activity_date pg_catalog.date;
begin
  if v_user_id is null then
    raise exception using errcode = '42501', message = 'Authentication required.';
  end if;
  if p_seconds is null or p_seconds < 1 or p_seconds > 120 then
    raise exception using errcode = '22023', message = 'Learning time must be 1 to 120 seconds.';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('learning-time:' || v_user_id::pg_catalog.text, 0)
  );

  -- A slice can never claim more time than has passed since the previous one, so
  -- repeated or parallel calls cannot inflate the total.
  select pg_catalog.max(last_recorded_at) into v_last
  from public.user_learning_time_days
  where user_id = v_user_id;

  v_seconds := case
    when v_last is null then p_seconds
    else least(
      p_seconds,
      greatest(pg_catalog.floor(extract(epoch from v_now - v_last))::pg_catalog.int4, 0)
    )
  end;
  if v_seconds <= 0 then return; end if;

  select settings.timezone into v_timezone
  from public.user_settings as settings
  where settings.user_id = v_user_id;
  if v_timezone is null or not exists (
    select 1 from pg_catalog.pg_timezone_names where name = v_timezone
  ) then v_timezone := 'UTC'; end if;
  v_activity_date := (v_now at time zone v_timezone)::pg_catalog.date;

  insert into public.user_learning_time_days (user_id, activity_date, active_seconds, last_recorded_at)
  values (v_user_id, v_activity_date, v_seconds, v_now)
  on conflict on constraint user_learning_time_days_pkey do update
  set active_seconds = least(
        public.user_learning_time_days.active_seconds + excluded.active_seconds,
        86400
      ),
      last_recorded_at = excluded.last_recorded_at;

end;
$$;

revoke all on function public.record_learning_time(pg_catalog.int4) from public, anon;
grant execute on function public.record_learning_time(pg_catalog.int4) to authenticated;

create table public.user_resource_opens (
  id pg_catalog.int8 generated always as identity primary key,
  user_id pg_catalog.uuid not null references auth.users(id) on delete cascade,
  resource_id pg_catalog.text not null,
  opened_at pg_catalog.timestamptz not null default pg_catalog.now(),
  constraint user_resource_opens_known_resource check (
    resource_id = any (array[
      'type-2-diabetes-basics','understanding-a1c','monitoring-blood-sugar',
      'diabetes-meal-planning','cultural-foods','physical-activity',
      'diabetes-treatments','low-blood-sugar','managing-sick-days',
      'heart-disease-and-stroke','kidney-health','eye-health','foot-care','oral-health',
      'diabetes-and-mental-health','diabetes-education-and-support','financial-help',
      'emergency-preparedness'
    ]::pg_catalog.text[])
  )
);

create index user_resource_opens_user_time_idx
on public.user_resource_opens (user_id, opened_at desc);

alter table public.user_resource_opens enable row level security;

create policy "users read own resource opens"
on public.user_resource_opens for select to authenticated
using (user_id = auth.uid());

grant select on public.user_resource_opens to authenticated;
revoke insert, update, delete on public.user_resource_opens from authenticated;
revoke all on public.user_resource_opens from anon;

create or replace function public.record_resource_open(p_resource_id pg_catalog.text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id pg_catalog.uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception using errcode = '42501', message = 'Authentication required.';
  end if;
  -- The table's check constraint rejects unknown resource ids.
  insert into public.user_resource_opens (user_id, resource_id)
  values (v_user_id, p_resource_id);
end;
$$;

revoke all on function public.record_resource_open(pg_catalog.text) from public, anon;
grant execute on function public.record_resource_open(pg_catalog.text) to authenticated;
