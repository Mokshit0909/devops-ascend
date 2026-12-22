begin;
create schema if not exists academy;
revoke all on schema academy from public, anon, authenticated;
create table academy.learners(
 id uuid primary key references auth.users on delete cascade,
 data jsonb not null default '{}', rev int default 0, last_tick timestamptz,
 alias text, listed boolean default false, blocked boolean default false,
 repo text, summary text, approved boolean default false
);
create table academy.minutes_log(
 learner uuid references academy.learners on delete cascade,
 stamp date, seconds integer default 0, primary key(learner,stamp)
);
create table academy.admins(id uuid primary key references auth.users on delete cascade);
create table academy.guidance(day int primary key check(day between 1 and 90), body text not null);
alter table academy.learners enable row level security;
alter table academy.minutes_log enable row level security;
alter table academy.admins enable row level security;
alter table academy.guidance enable row level security;

create function public.ascend(action text, payload jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); admin_ok boolean; x academy.learners; t timestamptz:=clock_timestamp();
 today date:=(t at time zone 'UTC')::date; delta int; result jsonb;
begin
 if action='community' then
 return jsonb_build_object(
 'board',coalesce((select jsonb_agg(jsonb_build_object('name',l.alias,'time',a.total,'week',a.weekly,'tasks',p.n,'projects',p.m,'days',p.d))
 from academy.learners l
 cross join lateral (select coalesce(sum(seconds),0) total,coalesce(sum(seconds) filter(where stamp>=date_trunc('week',today::timestamp)::date),0) weekly from academy.minutes_log where learner=l.id) a
 cross join lateral (select count(*) n,count(*) filter(where key like '%.4') m,count(*) filter(where key like '%.0' and
 (select bool_and(l.data->'done'->(split_part(key,'.',1)||'.'||i)='true'::jsonb is true) from generate_series(0,6) i)) d
 from jsonb_each(l.data->'done') where key ~ '^([1-9]|[1-8][0-9]|90)[.][0-6]$' and value='true') p
 where l.listed and not l.blocked),'[]'),
 'projects',coalesce((select jsonb_agg(jsonb_build_object('name',alias,'repo',repo,'summary',summary)) from academy.learners where approved and not blocked),'[]'),
 'tips',coalesce((select jsonb_object_agg(day,body) from academy.guidance),'{}'));
 end if;
 if u is null then raise exception 'Sign in first'; end if;
 select exists(select from academy.admins where id=u) into admin_ok;
 insert into academy.learners(id) values(u) on conflict do nothing;
 select * into x from academy.learners where id=u for update;
 if action='save' then
 if jsonb_typeof(payload->'data'->'done') is distinct from 'object' or length(payload::text)>500000 then raise exception 'Invalid or oversized progress'; end if;
 update academy.learners set data=payload->'data',rev=rev+1 where id=u and rev=(payload->>'rev')::int returning * into x;
 if not found then raise exception 'Newer progress exists. Export your changes and reload.'; end if;
 elsif action='tick' then
 delta:=case when x.last_tick is null or t-x.last_tick>interval '45 seconds' then 0 else least(30,floor(extract(epoch from t-x.last_tick))::int) end;
 update academy.learners set last_tick=t where id=u;
 if delta>0 then insert into academy.minutes_log values(u,today,delta) on conflict(learner,stamp) do update set seconds=academy.minutes_log.seconds+excluded.seconds; end if;
 elsif action='visibility' then
 if coalesce(payload->>'name','') !~ '^[a-zA-Z0-9_-]{3,24}$' then raise exception 'Use 3–24 letters, numbers, underscores or hyphens'; end if;
 update academy.learners set alias=payload->>'name',listed=coalesce((payload->>'listed')::boolean,false),approved=approved and alias=payload->>'name' where id=u;
 elsif action='submit' then
 if x.blocked or x.alias is null or coalesce(payload->>'repo','') !~ '^https://github[.]com/[a-zA-Z0-9-]+/[a-zA-Z0-9_.-]+/?$' or length(trim(coalesce(payload->>'summary',''))) not between 8 and 250 then raise exception 'Set a handle and enter a GitHub repository URL and 8–250 character summary'; end if;
 update academy.learners set repo=payload->>'repo',summary=payload->>'summary',approved=false where id=u;
 elsif action='withdraw' then
 update academy.learners set approved=false,repo=null,summary=null where id=u;
 elsif admin_ok and action='moderate' then
 update academy.learners set blocked=payload->>'decision'='block',approved=payload->>'decision'='approve' and repo is not null where id=(payload->>'id')::uuid;
 elsif admin_ok and action='tip' then
 insert into academy.guidance values((payload->>'day')::int,left(payload->>'body',600)) on conflict(day) do update set body=excluded.body;
 elsif action<>'load' then raise exception 'Permission denied'; end if;
 select * into x from academy.learners where id=u;
 result:=jsonb_build_object('name',x.alias,'listed',x.listed,'repo',x.repo,'approved',x.approved,'summary',x.summary,'rev',x.rev,'admin',admin_ok,
 'activity',coalesce((select jsonb_object_agg(stamp,seconds) from academy.minutes_log where learner=u),'{}'));
 if action='load' then result:=result||jsonb_build_object('data',x.data); end if;
 if admin_ok and action in ('load','moderate') then
 result:=result||jsonb_build_object('people',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',alias,'repo',repo,'summary',summary,'approved',approved,'blocked',blocked)) from academy.learners where alias is not null),'[]')); end if;
 return result;
end $$;
revoke all on function public.ascend(text,jsonb) from public;
grant execute on function public.ascend(text,jsonb) to anon,authenticated;
commit;
