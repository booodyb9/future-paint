-- Private CMS schema. Only the trusted Vercel server uses this schema.
create schema if not exists future_paints;
revoke all on schema future_paints from public, anon, authenticated;
grant usage on schema future_paints to service_role;
create table if not exists future_paints.content_records (
 id text primary key, type text not null, title text not null, slug text not null,
 status text not null default 'draft', data text not null,
 position integer not null default 0, version integer not null default 1,
 created_at text not null, updated_at text not null, unique(type,slug)
);
create index if not exists content_status on future_paints.content_records(type,status);
create table if not exists future_paints.site_settings (key text primary key, value text not null, updated_at text not null);
create table if not exists future_paints.content_drafts (record_id text primary key, payload text not null, base_version integer not null, revision integer not null default 1, updated_at text not null);
create table if not exists future_paints.media (id text primary key, key text unique not null, name text not null, mime text not null, size integer not null, alt text not null, created_at text not null);
create table if not exists future_paints.contact_requests (id text primary key, name text not null, phone text not null, service text not null, message text not null, selection text not null, status text not null default 'new', ip_hash text not null, created_at text not null, updated_at text not null);
create index if not exists request_rate on future_paints.contact_requests(ip_hash,created_at);
create table if not exists future_paints.audit_log (id text primary key, user_id text not null, action text not null, entity_id text not null, created_at text not null);
create table if not exists future_paints.ai_jobs (id text primary key, user_id text not null, record_id text not null, action text not null, status text not null, created_at text not null, finished_at text, result text);
create index if not exists ai_job_rate on future_paints.ai_jobs(user_id,created_at);
alter table future_paints.content_records enable row level security;
alter table future_paints.site_settings enable row level security;
alter table future_paints.content_drafts enable row level security;
alter table future_paints.media enable row level security;
alter table future_paints.contact_requests enable row level security;
alter table future_paints.audit_log enable row level security;
alter table future_paints.ai_jobs enable row level security;
grant all on all tables in schema future_paints to service_role;
create or replace function future_paints.json_extract(document text, path text) returns text language sql immutable set search_path=pg_catalog as $$ select document::jsonb #>> string_to_array(substring(path from 3),'.') $$;
create or replace function future_paints.json_set(document text, path text, value text) returns text language sql immutable set search_path=pg_catalog as $$ select jsonb_set(document::jsonb,string_to_array(substring(path from 3),'.'),to_jsonb(value))::text $$;
create or replace function future_paints.instr(document text, needle text) returns integer language sql immutable set search_path=pg_catalog as $$ select position(needle in document) $$;
-- Application statements arrive only from a server secret; no browser SQL endpoint.
-- Every batch runs in one Postgres transaction and rolls back on the first failure.
create or replace function public.future_paints_query(statements jsonb) returns jsonb
language plpgsql security invoker set search_path=future_paints,pg_catalog set statement_timeout='20s' as $$
declare statement text; rows jsonb; output jsonb:='[]'::jsonb; affected integer;
begin
 if jsonb_typeof(statements)<>'array' or jsonb_array_length(statements)>100 then raise exception 'Invalid batch'; end if;
 for statement in select jsonb_array_elements_text(statements) loop
  if statement ~* '^\s*SELECT\s' then
   execute 'select coalesce(jsonb_agg(to_jsonb(r)),''[]''::jsonb) from ('||statement||') r' into rows;
   affected:=0;
  elsif statement ~* '^\s*(INSERT|UPDATE|DELETE)\s' then
   execute 'with changed as ('||statement||' returning *) select coalesce(jsonb_agg(to_jsonb(r)),''[]''::jsonb) from changed r' into rows;
   affected:=jsonb_array_length(rows);
  else raise exception 'Unsupported statement';
  end if;
  output:=output||jsonb_build_array(jsonb_build_object('results',rows,'meta',jsonb_build_object('changes',affected),'success',true));
 end loop;
 return output;
end $$;
revoke all on function public.future_paints_query(jsonb) from public, anon, authenticated;
grant execute on function public.future_paints_query(jsonb) to service_role;
revoke all on all functions in schema future_paints from public,anon,authenticated;
grant execute on all functions in schema future_paints to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('future-paints-media','future-paints-media',false,3145728,array['image/jpeg','image/png','image/webp'])
 on conflict(id) do nothing;
