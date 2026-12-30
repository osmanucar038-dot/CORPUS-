-- CORPUS Solo ortak sunucu kurulumu: bir proje, çok kullanıcı.
-- YENİ ve BOŞ bir Supabase projesinde bir kez çalıştırılır (SQL Editor > Run).
-- Kişisel CORPUS projesinde ya da kurulum.sql'in çalıştığı projede çalıştırma.
do $$ begin
  if to_regclass('public.owner') is not null then raise exception 'Bu proje tek kişilik CORPUS için kurulmuş. Yeni bir proje aç.'; end if;
end $$;

-- 1. Tablolar. Her satır bir kullanıcıya aittir, hesap silinince satırları da silinir.
create table if not exists public.docs(
  uid uuid not null default auth.uid() references auth.users(id) on delete cascade,
  coll text not null check (coll in ('exams','log','plan','defter','tipler','meta')),
  id text not null check (length(id) between 1 and 120),
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 400000),
  updated_at timestamptz not null default now(),
  primary key (uid, coll, id));
create table if not exists public.profil(
  uid uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  yetiskin boolean not null,
  kosul_surum text not null,
  kosul_at timestamptz not null default now());
-- Koşulların kabul kayıtları (ispat için)
create table if not exists public.izin_kaydi(
  no bigint generated always as identity primary key,
  uid uuid not null references auth.users(id) on delete cascade,
  ne text not null, deger boolean not null, surum text, at timestamptz not null default now());

-- 2. Sunucu sınırları
create table if not exists public.sinir(tek boolean primary key default true check (tek), kayit int not null default 6000);
insert into public.sinir default values on conflict do nothing;

create or replace function public.docs_denetle() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.updated_at := now();
  if tg_op = 'INSERT' and (select count(*) from public.docs where uid = new.uid) >= (select kayit from public.sinir)
    then raise exception 'KAYIT_SINIRI'; end if;
  return new;
end $$;
drop trigger if exists docs_denetle on public.docs;
create trigger docs_denetle before insert or update on public.docs for each row execute function public.docs_denetle();

-- 3. Koşulları kabul etmeyen kayıt yazamaz
create or replace function public.kosul_ok() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profil where uid = auth.uid()) $$;

-- 4. Koşulların kabulü
create or replace function public.kosul_kabul(p_yetiskin boolean, p_surum text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or p_yetiskin is null or coalesce(p_surum,'') = '' then raise exception 'EKSIK'; end if;
  insert into public.profil(uid, yetiskin, kosul_surum) values (auth.uid(), p_yetiskin, p_surum)
  on conflict (uid) do update set yetiskin = excluded.yetiskin, kosul_surum = excluded.kosul_surum, kosul_at = now();
  insert into public.izin_kaydi(uid, ne, deger, surum) values (auth.uid(), 'kosul', true, p_surum);
end $$;

-- 5. Hesap silme: hesap ve bütün verisi birlikte gider
create or replace function public.hesabimi_sil() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'EKSIK'; end if;
  delete from auth.users where id = auth.uid();
end $$;

-- 6. Satır güvenliği: herkes yalnız kendi satırını görür
alter table public.docs enable row level security;
alter table public.profil enable row level security;
alter table public.izin_kaydi enable row level security;
alter table public.sinir enable row level security;
drop policy if exists kendi on public.docs;
create policy kendi on public.docs for all to authenticated using (uid = (select auth.uid())) with check (uid = (select auth.uid()) and (select public.kosul_ok()));
drop policy if exists kendi on public.profil;
create policy kendi on public.profil for select to authenticated using (uid = (select auth.uid()));

-- 7. Yetkiler
revoke all on public.docs, public.profil, public.izin_kaydi, public.sinir from public, anon, authenticated;
grant select, insert, update, delete on public.docs to authenticated;
grant select on public.profil to authenticated;
revoke all on function public.docs_denetle(), public.kosul_ok(), public.kosul_kabul(boolean,text), public.hesabimi_sil() from public, anon, authenticated;
grant execute on function public.kosul_ok(), public.kosul_kabul(boolean,text), public.hesabimi_sil() to authenticated;
notify pgrst, 'reload schema';
