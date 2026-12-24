-- CORPUS kurulum (bir kez çalıştır)
create table if not exists public.docs(
  coll text not null, id text not null,
  data jsonb not null default '{}'::jsonb,
  version int not null default 1,
  updated_at timestamptz not null default now(),
  primary key (coll, id));
create table if not exists public.blobs(id text primary key, mime text, b64 text, created_at timestamptz not null default now());
create table if not exists public.owner(uid uuid primary key);

create or replace function public.corpus_ok() returns boolean
language sql stable security definer set search_path = public as $$
  select (auth.uid() is not null and exists (select 1 from public.owner where uid = auth.uid()))
      or encode(sha256(convert_to(coalesce(current_setting('request.headers', true)::json->>'x-corpus-key', ''), 'UTF8')), 'hex')
         = 'ANAHTAR_OZETI';
$$;

create or replace function public.claim_owner() returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return false; end if;
  insert into public.owner(uid) select auth.uid() where not exists (select 1 from public.owner);
  return exists (select 1 from public.owner where uid = auth.uid());
end $$;

create or replace function public.bump_version() returns trigger language plpgsql as $$
begin
  if tg_op = 'UPDATE' then new.version := old.version + 1; end if;
  new.updated_at := now(); return new;
end $$;
drop trigger if exists docs_bump on public.docs;
create trigger docs_bump before insert or update on public.docs for each row execute function public.bump_version();

-- Widget için: sadece bugünün bitmiş ders adları (başka veri yok)
create or replace function public.widget_today(d text) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce((select jsonb_agg(b->>'ders') from public.docs, jsonb_array_elements(data->'blocks') b
                   where coll = 'plan' and id = d and (b->>'done')::boolean), '[]'::jsonb);
$$;

alter table public.docs enable row level security;
alter table public.blobs enable row level security;
alter table public.owner enable row level security;
drop policy if exists docs_all on public.docs;
create policy docs_all on public.docs for all to anon, authenticated using (public.corpus_ok()) with check (public.corpus_ok());
drop policy if exists blobs_all on public.blobs;
create policy blobs_all on public.blobs for all to anon, authenticated using (public.corpus_ok()) with check (public.corpus_ok());

revoke all on function public.corpus_ok() from public;
grant execute on function public.corpus_ok() to anon, authenticated;
grant execute on function public.claim_owner() to authenticated;
grant execute on function public.widget_today(text) to anon, authenticated;
grant select, insert, update, delete on public.docs, public.blobs to anon, authenticated;

do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;
