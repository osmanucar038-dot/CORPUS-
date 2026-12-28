-- CORPUS Solo kurulumu. Supabase > SQL Editor'a yapıştır, Run'a bas.
-- Yeniden çalıştırmak zarar vermez, kayıtları silmez.
-- DİKKAT: Yalnız yeni bir projede çalıştır. Eski CORPUS projesinde çalıştırırsan
-- Claude erişimi ve ana ekran widget bağlantısı kapanır.

-- 1. Tablolar
create table if not exists public.docs(
  coll text not null, id text not null,
  data jsonb not null default '{}'::jsonb,
  version int not null default 1,
  updated_at timestamptz not null default now(),
  primary key (coll, id));
create table if not exists public.blobs(id text primary key, mime text, b64 text, created_at timestamptz not null default now());
create table if not exists public.owner(uid uuid primary key);

-- 2. Veriye yalnız sahibi ulaşır. Sahip: uygulamaya ilk giriş yapan hesap.
create or replace function public.corpus_ok() returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and exists (select 1 from public.owner where uid = auth.uid());
$$;

create or replace function public.claim_owner() returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return false; end if;
  lock table public.owner in exclusive mode;
  insert into public.owner(uid) select auth.uid() where not exists (select 1 from public.owner);
  return exists (select 1 from public.owner where uid = auth.uid());
end $$;

create or replace function public.bump_version() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then new.version := old.version + 1; end if;
  new.updated_at := now(); return new;
end $$;
drop trigger if exists docs_bump on public.docs;
create trigger docs_bump before insert or update on public.docs for each row execute function public.bump_version();

-- 3. Bağlantı denemesi için boş cevap (veri vermez)
create or replace function public.widget_today(d text) returns jsonb
language sql stable set search_path = '' as $$ select '[]'::jsonb $$;

-- 4. Satır güvenliği (RLS)
alter table public.docs enable row level security;
alter table public.blobs enable row level security;
alter table public.owner enable row level security;
drop policy if exists docs_all on public.docs;
create policy docs_all on public.docs for all to authenticated using (public.corpus_ok()) with check (public.corpus_ok());
drop policy if exists blobs_all on public.blobs;
create policy blobs_all on public.blobs for all to authenticated using (public.corpus_ok()) with check (public.corpus_ok());

-- 5. Yetkiler
revoke all on public.docs, public.blobs, public.owner from anon, authenticated;
grant select, insert, update, delete on public.docs, public.blobs to authenticated;
revoke all on function public.corpus_ok(), public.claim_owner(), public.widget_today(text) from public, anon;
grant execute on function public.corpus_ok(), public.claim_owner() to authenticated;
grant execute on function public.widget_today(text) to anon, authenticated;

-- 6. Cihazlar arası anlık eşitleme
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; when undefined_object then null; end $$;

-- 7. API tabloları hemen tanısın
notify pgrst, 'reload schema';
