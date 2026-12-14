-- Words defined, games played and questions asked, recorded as bare counts for the
-- Journey page's "This week" panel. Nothing here stores what someone typed or asked:
-- only an event type, an optional public content key (a glossary term or game name)
-- and a time. Every weekly tracking table keeps only the last eight weeks.

create table public.user_learning_events (
  id pg_catalog.int8 generated always as identity primary key,
  user_id pg_catalog.uuid not null references auth.users(id) on delete cascade,
  event_type pg_catalog.text not null,
  item_key pg_catalog.text,
  occurred_at pg_catalog.timestamptz not null default pg_catalog.now(),
  constraint user_learning_events_type_valid check (
    event_type = any (array['word_defined', 'game_played', 'question_asked']::pg_catalog.text[])
  ),
  -- Keys are public content identifiers only, never free text.
  constraint user_learning_events_key_valid check (
    (event_type = 'question_asked' and item_key is null)
    or (event_type <> 'question_asked' and item_key ~ '^[a-z0-9][a-z0-9:-]{0,79}$')
  )
);

create index user_learning_events_user_time_idx
on public.user_learning_events (user_id, occurred_at desc);

alter table public.user_learning_events enable row level security;

create policy "users read own learning events"
on public.user_learning_events for select to authenticated
using (user_id = auth.uid());

grant select on public.user_learning_events to authenticated;
revoke insert, update, delete on public.user_learning_events from authenticated;
revoke all on public.user_learning_events from anon;

-- Data minimisation: weekly activity older than eight weeks is never shown, so it is deleted.
create or replace function public.prune_weekly_activity(p_user_id pg_catalog.uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.user_learning_events
  where user_id = p_user_id and occurred_at < pg_catalog.now() - interval '56 days';
  delete from public.user_resource_opens
  where user_id = p_user_id and opened_at < pg_catalog.now() - interval '56 days';
  delete from public.user_learning_time_days
  where user_id = p_user_id and activity_date < (pg_catalog.now() - interval '56 days')::pg_catalog.date;
$$;

revoke all on function public.prune_weekly_activity(pg_catalog.uuid) from public, anon, authenticated;

create or replace function public.record_learning_event(
  p_event_type pg_catalog.text,
  p_item_key pg_catalog.text default null
)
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

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('learning-events:' || v_user_id::pg_catalog.text, 0)
  );

  -- A generous daily ceiling keeps a misbehaving client from filling the table.
  if (
    select pg_catalog.count(*) from public.user_learning_events
    where user_id = v_user_id and occurred_at > pg_catalog.now() - interval '1 day'
  ) >= 500 then
    return;
  end if;

  -- A word counts once a day, however often its definition is read.
  if p_event_type = 'word_defined' and exists (
    select 1 from public.user_learning_events
    where user_id = v_user_id
      and event_type = 'word_defined'
      and item_key = p_item_key
      and occurred_at > pg_catalog.now() - interval '1 day'
  ) then
    return;
  end if;

  -- The table's check constraints reject unknown types and anything that is not a content key.
  insert into public.user_learning_events (user_id, event_type, item_key)
  values (v_user_id, p_event_type, p_item_key);

  perform public.prune_weekly_activity(v_user_id);
end;
$$;

revoke all on function public.record_learning_event(pg_catalog.text, pg_catalog.text)
from public, anon;
grant execute on function public.record_learning_event(pg_catalog.text, pg_catalog.text)
to authenticated;

-- Existing recorders now also clear anything older than eight weeks.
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


  perform public.prune_weekly_activity(v_user_id);
end;
$$;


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
  insert into public.user_resource_opens (user_id, resource_id)
  values (v_user_id, p_resource_id);
  perform public.prune_weekly_activity(v_user_id);
end;
$$;
