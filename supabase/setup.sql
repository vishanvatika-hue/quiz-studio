begin;
create schema studio;
revoke all on schema studio from public, anon, authenticated;
create table studio.members (
  slot integer primary key check(slot in (1,2)),
  uid uuid unique not null references auth.users(id),
  display_name text not null
);
create table studio.quizzes (
  id text primary key,
  brief jsonb not null
);
create table studio.items (
  id text primary key,
  item jsonb not null
);
create table studio.placements (
  quiz text references studio.quizzes, position int check(position between 1 and 10),
  item text references studio.items, primary key(quiz,position), unique(quiz,item)
);
create table studio.reviews (
  quiz text references studio.quizzes, reviewer uuid references studio.members(uid),
  revision int not null, finished boolean not null, payload jsonb not null,
  saved_at timestamptz default now(), primary key(quiz,reviewer)
);
create table studio.history (like studio.reviews including defaults);
create table studio.golden (
  quiz text references studio.quizzes, position int check(position between 0 and 10),
  snapshot jsonb not null, rationale text not null check(length(trim(rationale))>0),
  primary key(quiz,position)
);
-- Private tables have no client grants. All requests go through the single RPC.
revoke all on all tables in schema studio from public, anon, authenticated;
do $$ declare t text; begin
 foreach t in array array['members','quizzes','items','placements','reviews','history','golden'] loop
 execute format('alter table studio.%I enable row level security',t);
 end loop;
end $$;

create function public.quiz_studio(qid text default null, body jsonb default null,
 expected int default 0, finish boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid := auth.uid(); who text; previous studio.reviews; entry jsonb; n int; field text;
begin
 select display_name into who from studio.members where uid=me;
 if who is null then raise exception 'Reviewer access required'; end if;
 if body is not null then
  if qid is null or jsonb_typeof(body)<>'object' or length(body::text)>50000 then raise exception 'Invalid review'; end if;
  perform 1 from studio.quizzes where id=qid for update;
  if not found then raise exception 'Unknown quiz'; end if;
  select * into previous from studio.reviews where quiz=qid and reviewer=me;
  if expected is distinct from coalesce(previous.revision,0) then raise exception 'Newer review found. Reload before continuing.'; end if;
  if previous.finished and not finish then raise exception 'Submitted review cannot revert to draft'; end if;
  if finish then
   foreach field in array array['appeal','enjoyment','variety','fit','pacing','challenge','learning','cohesion'] loop
    if coalesce(body->>field,'') !~ '^[1-5]$' then raise exception 'Missing quiz rating %',field; end if;
   end loop;
   if coalesce(body->>'verdict','') not in ('Exceptional','Approve','Improve','Reject') or
      coalesce(body->>'share','') not in ('Yes','No') or coalesce(body->>'again','') not in ('Yes','No') then raise exception 'Incomplete quiz verdict'; end if;
   if jsonb_array_length(body->'answers') is distinct from 10 then raise exception 'Expected ten answers'; end if;
   for n in 1..10 loop
    entry := body->'answers'->(n-1);
    if not exists(select from studio.placements p join studio.items i on i.id=p.item where p.quiz=qid and p.position=n and i.id=entry->>'id' and (i.item->'options') ? (entry->>'choice')) then raise exception 'Invalid answer %',n; end if;
    foreach field in array array['enjoyment','fit','difficulty'] loop
     if coalesce(entry->>field,'') !~ '^[1-5]$' then raise exception 'Missing item rating %',field; end if;
    end loop;
    if coalesce(entry->>'verdict','') not in ('Exceptional','Approve','Improve','Reject from quiz','Reject from bank')
     or coalesce(entry->>'accuracy','') not in ('Verified','Unverified','Incorrect','Unsure')
     or coalesce(entry->>'ambiguous','') not in ('Yes','No','Unsure') then raise exception 'Incomplete item review'; end if;
   end loop;
  end if;
  if previous.revision is not null then insert into studio.history select previous.*; end if;
  insert into studio.reviews values(qid,me,expected+1,finish,body,now())
    on conflict(quiz,reviewer) do update set revision=excluded.revision,finished=excluded.finished,payload=excluded.payload,saved_at=now();
 end if;
 return jsonb_build_object('name',who,'quizzes',(
  select jsonb_agg(q.brief || jsonb_build_object('revision',coalesce(r.revision,0),'mine',r.payload,
   'finished',coalesce(r.finished,false),'peer',case when r.finished then
    (select payload from studio.reviews where quiz=q.id and reviewer<>me and finished) end,
   'questions',case when qid=q.id then (select jsonb_agg(i.item order by p.position) from studio.placements p join studio.items i on i.id=p.item where p.quiz=q.id) end) order by q.id)
  from studio.quizzes q left join studio.reviews r on r.quiz=q.id and r.reviewer=me
 ));
end $$;
revoke execute on function public.quiz_studio(text,jsonb,int,boolean) from public,anon;
grant execute on function public.quiz_studio(text,jsonb,int,boolean) to authenticated;
commit;
