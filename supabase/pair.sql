-- Run once in the Supabase SQL Editor. Save the returned pairing code privately.
-- Re-running rotates the code on all devices without deleting reviews.
begin;
create schema if not exists quiz_pair;
revoke all on schema quiz_pair from public, anon, authenticated;
create table if not exists quiz_pair.access (
  singleton boolean primary key check(singleton), digest bytea not null
);
create table if not exists quiz_pair.reviews (
  person text check (person in ('Vishan','Vatika')),
  quiz text check (quiz ~ '^(GEO|FOOD|SCI)-[0-9]{2}$'),
  revision uuid not null default gen_random_uuid(),
  payload jsonb not null check (jsonb_typeof(payload)='object'
    and payload ? 'answers' and jsonb_typeof(payload->'answers')='array'
    and jsonb_array_length(payload->'answers')<=10 and length(payload::text)<=100000),
  updated_at timestamptz not null default now(),
  primary key(person, quiz)
);
alter table quiz_pair.access enable row level security;
alter table quiz_pair.reviews enable row level security;
revoke all on all tables in schema quiz_pair from public,anon,authenticated;

create or replace function public.sync_quiz_reviews(
  code text, who text default null, round_id text default null,
  previous uuid default null, data jsonb default null
) returns jsonb language plpgsql security definer set search_path='' as $$
declare token uuid;
begin
  if not exists(select 1 from quiz_pair.access where digest=sha256(convert_to(code,'UTF8'))) then
    raise exception 'Pairing code rejected' using errcode='42501';
  end if;
  if data is null then
    return (select coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb) from quiz_pair.reviews r);
  end if;
  if previous is null then
    insert into quiz_pair.reviews(person,quiz,payload) values(who,round_id,data)
    on conflict do nothing returning revision into token;
  else
    update quiz_pair.reviews set payload=data,revision=gen_random_uuid(),updated_at=now()
    where person=who and quiz=round_id and revision=previous returning revision into token;
  end if;
  if token is null then
    select revision into token from quiz_pair.reviews where person=who and quiz=round_id and payload=data;
    if token is null then raise exception 'Review conflict' using errcode='40001'; end if;
  end if;
  return to_jsonb(token);
end $$;
revoke all on function public.sync_quiz_reviews(text,text,text,uuid,jsonb) from public,authenticated;
grant execute on function public.sync_quiz_reviews(text,text,text,uuid,jsonb) to anon;
notify pgrst,'reload schema';
commit;

with generated as materialized (select gen_random_uuid()::text as pairing_code),
stored as (
  insert into quiz_pair.access values(true,sha256(convert_to((select pairing_code from generated),'UTF8')))
  on conflict(singleton) do update set digest=excluded.digest returning singleton
)
select pairing_code from generated, stored;
