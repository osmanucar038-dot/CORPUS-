-- Koçluk: öğrenci koçun kodunu kendisi girer, girince koç bütün kayıtlarını OKUR. Koç hiçbir kaydı değiştiremez, yalnız program önerir.
-- sunucu.sql'den sonra çalıştırılır. Yeniden çalıştırmak zarar vermez.
create table if not exists public.koc(
  uid uuid primary key references auth.users(id) on delete cascade,
  ad text not null check (length(ad) between 1 and 60),
  kod text not null unique,
  created_at timestamptz not null default now());
create table if not exists public.koc_bag(
  koc uuid not null references public.koc(uid) on delete cascade,
  ogrenci uuid not null references auth.users(id) on delete cascade,
  ad text not null check (length(ad) between 1 and 60),
  at timestamptz not null default now(),
  primary key (koc, ogrenci), check (koc <> ogrenci));
create index if not exists koc_bag_ogrenci on public.koc_bag(ogrenci);
create table if not exists public.koc_plan(
  no bigint generated always as identity primary key,
  koc uuid not null, ogrenci uuid not null, tarih date not null,
  veri jsonb not null check (pg_column_size(veri) < 20000),
  durum text not null default 'bekliyor' check (durum in ('bekliyor','kabul','ret')),
  at timestamptz not null default now(),
  foreign key (koc, ogrenci) references public.koc_bag(koc, ogrenci) on delete cascade);
create index if not exists koc_plan_bag on public.koc_plan(ogrenci, koc, tarih);

-- Tablolara doğrudan erişim yok, her şey aşağıdaki fonksiyonlardan geçer
alter table public.koc enable row level security;
alter table public.koc_bag enable row level security;
alter table public.koc_plan enable row level security;
revoke all on public.koc, public.koc_bag, public.koc_plan from public, anon, authenticated;

create or replace function public.koc_kim() returns uuid
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not public.kosul_ok() then raise exception 'EKSIK'; end if;
  return auth.uid();
end $$;
create or replace function public.koc_kod_uret() returns text
language plpgsql volatile security definer set search_path = '' as $$
declare h constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; k text; b bytea;
begin
  loop
    b := decode(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 'hex'); k := '';
    for i in 0..15 loop if length(k) < 8 and i not in (6, 8) and get_byte(b, i) < 248 then k := k || substr(h, get_byte(b, i) % 31 + 1, 1); end if; end loop;
    if length(k) = 8 and not exists (select 1 from public.koc where kod = k) then return k; end if;
  end loop;
end $$;

create or replace function public.koc_ol(p_ad text) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.koc_kim();
begin
  if length(trim(coalesce(p_ad, ''))) = 0 then raise exception 'AD_GEREK'; end if;
  insert into public.koc(uid, ad, kod) values (u, left(trim(p_ad), 60), public.koc_kod_uret()) on conflict (uid) do update set ad = excluded.ad;
end $$;
create or replace function public.koc_kod_yenile() returns void
language plpgsql security definer set search_path = '' as $$
begin update public.koc set kod = public.koc_kod_uret() where uid = public.koc_kim(); end $$;
create or replace function public.koc_birak() returns void
language plpgsql security definer set search_path = '' as $$
begin delete from public.koc where uid = public.koc_kim(); end $$;

create or replace function public.koc_bul(p_kod text) returns text
language plpgsql stable security definer set search_path = '' as $$
declare u uuid := public.koc_kim(); a text;
begin
  select ad into a from public.koc where kod = upper(regexp_replace(coalesce(p_kod, ''), '[^A-Za-z0-9]', '', 'g')) and uid <> u;
  if a is null then raise exception 'KOD_YOK'; end if;
  return a;
end $$;
create or replace function public.koc_katil(p_kod text, p_ad text, p_veli boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.koc_kim(); k uuid; p public.profil;
begin
  if length(trim(coalesce(p_ad, ''))) = 0 then raise exception 'AD_GEREK'; end if;
  select uid into k from public.koc where kod = upper(regexp_replace(coalesce(p_kod, ''), '[^A-Za-z0-9]', '', 'g')) and uid <> u;
  if k is null then raise exception 'KOD_YOK'; end if;
  select * into p from public.profil where uid = u;
  if not p.yetiskin and not coalesce(p_veli, false) then raise exception 'VELI_GEREK'; end if;
  if (select count(*) from public.koc_bag where ogrenci = u and koc <> k) >= 5 or (select count(*) from public.koc_bag where koc = k and ogrenci <> u) >= 200 then raise exception 'KOC_SINIRI'; end if;
  insert into public.koc_bag(koc, ogrenci, ad) values (k, u, left(trim(p_ad), 60)) on conflict (koc, ogrenci) do update set ad = excluded.ad;
  insert into public.izin_kaydi(uid, ne, deger, surum) values (u, 'koc', true, p.kosul_surum);
end $$;
create or replace function public.koc_ayril(p_koc uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.koc_kim();
begin
  delete from public.koc_bag where ogrenci = u and koc = p_koc;
  if found then insert into public.izin_kaydi(uid, ne, deger) values (u, 'koc', false); end if;
end $$;
create or replace function public.koc_cikar(p_ogrenci uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin delete from public.koc_bag where koc = public.koc_kim() and ogrenci = p_ogrenci; end $$;

-- Koç yalnız kendisine bağlanan öğrencinin kayıtlarını okur
create or replace function public.koc_veri(p_ogrenci uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare u uuid := public.koc_kim();
begin
  if not exists (select 1 from public.koc_bag where koc = u and ogrenci = p_ogrenci) then raise exception 'BAG_YOK'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('coll', coll, 'id', id, 'data', data)), '[]'::jsonb) from public.docs where uid = p_ogrenci);
end $$;
create or replace function public.koc_yolla(p_ogrenci uuid, p_tarih date, p_veri jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.koc_kim();
begin
  if not exists (select 1 from public.koc_bag where koc = u and ogrenci = p_ogrenci) then raise exception 'BAG_YOK'; end if;
  if p_tarih is null or p_tarih < current_date - 1 or p_tarih > current_date + 400 then raise exception 'TARIH'; end if;
  if coalesce(jsonb_typeof(p_veri->'blocks'), '') <> 'array' then raise exception 'PROGRAM'; end if;
  if jsonb_array_length(p_veri->'blocks') not between 1 and 40 then raise exception 'PROGRAM'; end if;
  if (select count(*) from public.koc_plan where koc = u and ogrenci = p_ogrenci and durum = 'bekliyor' and tarih <> p_tarih) >= 40 then raise exception 'PROGRAM_SINIRI'; end if;
  delete from public.koc_plan where koc = u and ogrenci = p_ogrenci and ((tarih = p_tarih and durum = 'bekliyor') or tarih < current_date - 60);
  insert into public.koc_plan(koc, ogrenci, tarih, veri) values (u, p_ogrenci, p_tarih, jsonb_build_object('blocks', p_veri->'blocks', 'not', left(coalesce(p_veri->>'not', ''), 500)));
end $$;
create or replace function public.koc_yanit(p_no bigint, p_kabul boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin update public.koc_plan set durum = case when p_kabul then 'kabul' else 'ret' end where no = p_no and ogrenci = public.koc_kim() and durum = 'bekliyor'; end $$;

-- Koçluk ekranının bütün verisi
create or replace function public.koc_durum() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare u uuid := public.koc_kim(); g date := (now() at time zone 'Europe/Istanbul')::date;
begin
  return jsonb_build_object(
    'koc', (select jsonb_build_object('ad', ad, 'kod', kod) from public.koc where uid = u),
    'koclarim', (select coalesce(jsonb_agg(jsonb_build_object('id', b.koc, 'ad', k.ad, 'at', b.at) order by b.at), '[]'::jsonb) from public.koc_bag b join public.koc k on k.uid = b.koc where b.ogrenci = u),
    'gelen', (select coalesce(jsonb_agg(jsonb_build_object('no', p.no, 'koc', k.ad, 'tarih', p.tarih, 'veri', p.veri) order by p.tarih, p.no), '[]'::jsonb) from public.koc_plan p join public.koc k on k.uid = p.koc where p.ogrenci = u and p.durum = 'bekliyor' and p.tarih >= g),
    'ogrenciler', (select coalesce(jsonb_agg(jsonb_build_object('id', b.ogrenci, 'ad', b.ad, 'at', b.at,
        'son', (select max(updated_at) from public.docs d where d.uid = b.ogrenci),
        'denemeler', (select coalesce(jsonb_agg(x.j), '[]'::jsonb) from (select jsonb_build_object('kind', data->'kind', 'name', data->'name', 'date', data->'date', 'scores', data->'scores', 'not', data->'not', 'ders', data->'ders') j
            from public.docs d where d.uid = b.ogrenci and coll = 'exams' and data->>'kind' in ('TYT','AYT','IB') order by data->>'date' desc nulls last, updated_at desc limit 6) x),
        'dk', (select coalesce(sum(case when jsonb_typeof(data->'min') = 'number' then (data->>'min')::numeric else 0 end), 0) from public.docs d where d.uid = b.ogrenci and coll = 'log' and id between to_char(g - 6, 'YYYY-MM-DD') and to_char(g, 'YYYY-MM-DD')),
        'plan', (select case when jsonb_typeof(data->'blocks') = 'array' then jsonb_build_object('top', jsonb_array_length(data->'blocks'), 'bitti', (select count(*) from jsonb_array_elements(data->'blocks') e where e->>'done' = 'true')) end from public.docs d where d.uid = b.ogrenci and coll = 'plan' and id = to_char(g, 'YYYY-MM-DD')),
        'yollanan', (select coalesce(jsonb_agg(jsonb_build_object('tarih', p.tarih, 'durum', p.durum) order by p.tarih), '[]'::jsonb) from public.koc_plan p where p.koc = u and p.ogrenci = b.ogrenci and p.tarih >= g - 3)
      ) order by b.ad), '[]'::jsonb) from public.koc_bag b where b.koc = u));
end $$;

revoke all on function public.koc_kim(), public.koc_kod_uret(), public.koc_ol(text), public.koc_kod_yenile(), public.koc_birak(), public.koc_bul(text), public.koc_katil(text,text,boolean), public.koc_ayril(uuid), public.koc_cikar(uuid), public.koc_veri(uuid), public.koc_yolla(uuid,date,jsonb), public.koc_yanit(bigint,boolean), public.koc_durum() from public, anon, authenticated;
grant execute on function public.koc_ol(text), public.koc_kod_yenile(), public.koc_birak(), public.koc_bul(text), public.koc_katil(text,text,boolean), public.koc_ayril(uuid), public.koc_cikar(uuid), public.koc_veri(uuid), public.koc_yolla(uuid,date,jsonb), public.koc_yanit(bigint,boolean), public.koc_durum() to authenticated;
notify pgrst, 'reload schema';
