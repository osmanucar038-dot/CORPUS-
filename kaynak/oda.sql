-- Çalışma odaları: kim hangi masada, hangi dersi, ne kadar süredir çalışıyor. sunucu.sql'den sonra çalıştırılır, yeniden çalıştırmak zarar vermez.
-- Ortak salonda ad yerine uygulamanın verdiği takma ad, serbest ders adı yerine bilinen ders listesi kullanılır. Yazışma yoktur.
create table if not exists public.oda(
  id uuid primary key default gen_random_uuid(),
  sahip uuid references auth.users(id) on delete cascade,
  ad text not null check (length(ad) between 1 and 40),
  kod text unique, ortak boolean not null default false,
  created_at timestamptz not null default now(),
  check (ortak = (sahip is null)), check (ortak = (kod is null)));
create unique index if not exists oda_tek_ortak on public.oda(ortak) where ortak;
insert into public.oda(ad, ortak) select 'Ortak salon', true where not exists (select 1 from public.oda where ortak);
create table if not exists public.oda_uye(
  no bigint generated always as identity unique,
  oda uuid not null references public.oda(id) on delete cascade,
  uid uuid not null references auth.users(id) on delete cascade,
  ad text not null check (length(ad) between 1 and 24),
  at timestamptz not null default now(), primary key (oda, uid));
create index if not exists oda_uye_uid on public.oda_uye(uid);
create table if not exists public.oda_masa(
  uid uuid primary key references auth.users(id) on delete cascade,
  oda uuid not null references public.oda(id) on delete cascade,
  yer smallint not null check (yer between 0 and 59),
  gorunus text not null default '0-0-0' check (gorunus ~ '^\d{1,2}-\d{1,2}-\d{1,2}$'),
  ders text not null default '' check (length(ders) <= 40),
  calisiyor boolean not null default false,
  sn integer not null default 0 check (sn between 0 and 86400),
  basla timestamptz not null default now(), nabiz timestamptz not null default now(),
  tepki smallint check (tepki between 1 and 4), tepki_at timestamptz,
  unique (oda, yer));
alter table public.oda enable row level security;
alter table public.oda_uye enable row level security;
alter table public.oda_masa enable row level security;
revoke all on public.oda, public.oda_uye, public.oda_masa from public, anon, authenticated;

create or replace function public.oda_kim() returns uuid
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not public.kosul_ok() then raise exception 'EKSIK'; end if;
  return auth.uid();
end $$;
create or replace function public.oda_kod_uret() returns text
language plpgsql volatile security definer set search_path = '' as $$
declare h constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; k text; b bytea;
begin
  loop
    b := decode(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 'hex'); k := '';
    for i in 0..15 loop if length(k) < 8 and i not in (6, 8) and get_byte(b, i) < 248 then k := k || substr(h, get_byte(b, i) % 31 + 1, 1); end if; end loop;
    if length(k) = 8 and not exists (select 1 from public.oda where kod = k) then return k; end if;
  end loop;
end $$;
create or replace function public.oda_takma(p uuid) returns text
language sql immutable security definer set search_path = '' as $$
  select (array['Sakin','Neşeli','Azimli','Meraklı','Uykusuz','Hızlı','Sabırlı','Dalgın','Cesur','Sessiz','Parlak','Kararlı'])[1 + ('x' || substr(md5(p::text || 'a'), 1, 6))::bit(24)::int % 12]
    || ' ' || (array['Baykuş','Tilki','Panda','Kirpi','Yunus','Kaplumbağa','Sincap','Penguen','Kedi','Leylek','Ahtapot','Karınca','Zürafa','Kartal'])[1 + ('x' || substr(md5(p::text || 'b'), 1, 6))::bit(24)::int % 14] $$;
-- Masada sayılan: 150 saniye içinde haber veren ya da kronometresi açıkken telefonu kilitli duran (en çok 3 saat)
create or replace function public.oda_acik(m public.oda_masa) returns boolean
language sql stable set search_path = '' as $$ select m.nabiz > now() - interval '150 seconds' or (m.calisiyor and m.nabiz > now() - interval '3 hours') $$;
create or replace function public.oda_izin(p_oda uuid) returns public.oda
language plpgsql stable security definer set search_path = '' as $$
declare u uuid := public.oda_kim(); o public.oda;
begin
  select * into o from public.oda where id = p_oda;
  if o.id is null or not (o.ortak or exists (select 1 from public.oda_uye where oda = p_oda and uid = u)) then raise exception 'ODA_YOK'; end if;
  return o;
end $$;
create or replace function public.oda_hal(p_oda uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare u uuid := public.oda_kim(); o public.oda := public.oda_izin(p_oda);
begin
  return jsonb_build_object('id', o.id, 'ad', o.ad, 'ortak', o.ortak, 'kod', o.kod, 'sahip', coalesce(o.sahip = u, false), 'yer', case when o.ortak then 60 else 24 end,
    'kisiler', (select coalesce(jsonb_agg(jsonb_build_object('yer', m.yer, 'ben', m.uid = u, 'g', m.gorunus, 'c', m.calisiyor,
        'ad', case when o.ortak then public.oda_takma(m.uid) else (select e.ad from public.oda_uye e where e.oda = o.id and e.uid = m.uid) end,
        'ders', case when o.ortak and m.ders <> '' and not (m.ders = any (array['Türkçe / Paragraf','TYT Matematik','TYT Geometri','Geometri','AYT Geometri','TYT Fizik','TYT Kimya','TYT Biyoloji','TYT Sosyal','Sosyal','AYT Matematik','AYT Fizik','AYT Kimya','AYT Biyoloji','AYT Edebiyat','AYT Tarih-1','AYT Coğrafya-1','Edebiyat','Problemler','Paragraf','Coğrafya','Tarih','Deneme','Defter tekrarı'])) then 'Ders' else m.ders end,
        'sn', least(86400, m.sn + case when m.calisiyor then extract(epoch from now() - m.basla)::int else 0 end),
        'tepki', case when m.tepki_at > now() - interval '25 seconds' then m.tepki end) order by m.yer), '[]'::jsonb) from public.oda_masa m where m.oda = o.id and public.oda_acik(m)),
    'uyeler', case when o.ortak then '[]'::jsonb else (select coalesce(jsonb_agg(jsonb_build_object('no', e.no, 'ad', e.ad, 'ben', e.uid = u, 'sahip', e.uid = o.sahip) order by e.at), '[]'::jsonb) from public.oda_uye e where e.oda = o.id) end);
end $$;
create or replace function public.oda_listem() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare u uuid := public.oda_kim();
begin
  return (select jsonb_agg(jsonb_build_object('id', o.id, 'ad', o.ad, 'ortak', o.ortak, 'sahip', coalesce(o.sahip = u, false), 'kisi', (select count(*) from public.oda_masa m where m.oda = o.id and public.oda_acik(m)), 'takma', case when o.ortak then public.oda_takma(u) end) order by o.ortak desc, o.created_at)
    from public.oda o where o.ortak or exists (select 1 from public.oda_uye e where e.oda = o.id and e.uid = u));
end $$;
create or replace function public.oda_kur(p_ad text, p_takma text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.oda_kim(); i uuid;
begin
  if length(trim(coalesce(p_ad, ''))) = 0 or length(trim(coalesce(p_takma, ''))) = 0 then raise exception 'AD_GEREK'; end if;
  if (select count(*) from public.oda where sahip = u) >= 5 then raise exception 'ODA_SINIRI'; end if;
  insert into public.oda(sahip, ad, kod) values (u, left(trim(p_ad), 40), public.oda_kod_uret()) returning id into i;
  insert into public.oda_uye(oda, uid, ad) values (i, u, left(trim(p_takma), 24));
  return i;
end $$;
create or replace function public.oda_katil(p_kod text, p_takma text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.oda_kim(); i uuid;
begin
  if length(trim(coalesce(p_takma, ''))) = 0 then raise exception 'AD_GEREK'; end if;
  select id into i from public.oda where kod = upper(regexp_replace(coalesce(p_kod, ''), '[^A-Za-z0-9]', '', 'g'));
  if i is null then raise exception 'KOD_YOK'; end if;
  if not exists (select 1 from public.oda_uye where oda = i and uid = u) and ((select count(*) from public.oda_uye where oda = i) >= 50 or (select count(*) from public.oda_uye where uid = u) >= 20) then raise exception 'ODA_SINIRI'; end if;
  insert into public.oda_uye(oda, uid, ad) values (i, u, left(trim(p_takma), 24)) on conflict (oda, uid) do update set ad = excluded.ad;
  return i;
end $$;
-- Masaya otur ve haber ver. p_yer boşsa eski yer, o da yoksa ilk boş yer.
create or replace function public.oda_nabiz(p_oda uuid, p_yer integer, p_gorunus text, p_ders text, p_calisiyor boolean, p_sn integer, p_tepki integer default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.oda_kim(); o public.oda := public.oda_izin(p_oda); k integer := case when o.ortak then 60 else 24 end; y integer := p_yer;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_oda::text, 7));
  delete from public.oda_masa m where m.oda = p_oda and m.uid <> u and not public.oda_acik(m);
  if y is null then select yer into y from public.oda_masa where uid = u and oda = p_oda; end if;
  if y is null then select g into y from generate_series(0, k - 1) g where not exists (select 1 from public.oda_masa where oda = p_oda and yer = g) order by g limit 1; end if;
  if y is null then raise exception 'ODA_DOLU'; end if;
  if y < 0 or y >= k or exists (select 1 from public.oda_masa where oda = p_oda and yer = y and uid <> u) then raise exception 'YER_DOLU'; end if;
  insert into public.oda_masa as m (uid, oda, yer, gorunus, ders, calisiyor, sn, tepki, tepki_at)
    values (u, p_oda, y, case when p_gorunus ~ '^\d{1,2}-\d{1,2}-\d{1,2}$' then p_gorunus else '0-0-0' end, left(coalesce(p_ders, ''), 40), coalesce(p_calisiyor, false), greatest(0, least(86400, coalesce(p_sn, 0))), case when p_tepki between 1 and 4 then p_tepki end, case when p_tepki between 1 and 4 then now() end)
    on conflict (uid) do update set oda = excluded.oda, yer = excluded.yer, gorunus = excluded.gorunus, ders = excluded.ders, calisiyor = excluded.calisiyor, sn = excluded.sn, basla = now(), nabiz = now(),
      tepki = coalesce(excluded.tepki, m.tepki), tepki_at = coalesce(excluded.tepki_at, m.tepki_at);
  return public.oda_hal(p_oda);
end $$;
create or replace function public.oda_kalk() returns void
language plpgsql security definer set search_path = '' as $$ begin delete from public.oda_masa where uid = public.oda_kim(); end $$;
create or replace function public.oda_ayril(p_oda uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.oda_kim();
begin
  delete from public.oda where id = p_oda and sahip = u;
  delete from public.oda_masa where oda = p_oda and uid = u; delete from public.oda_uye where oda = p_oda and uid = u;
end $$;
create or replace function public.oda_cikar(p_oda uuid, p_no bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.oda_kim(); h uuid;
begin
  if not exists (select 1 from public.oda where id = p_oda and sahip = u) then raise exception 'ODA_YOK'; end if;
  delete from public.oda_uye where oda = p_oda and no = p_no and uid <> u returning uid into h;
  delete from public.oda_masa where oda = p_oda and uid = h;
  update public.oda set kod = public.oda_kod_uret() where id = p_oda and h is not null;
end $$;
revoke all on function public.oda_kim(), public.oda_kod_uret(), public.oda_takma(uuid), public.oda_acik(public.oda_masa), public.oda_izin(uuid), public.oda_hal(uuid), public.oda_listem(), public.oda_kur(text,text), public.oda_katil(text,text), public.oda_nabiz(uuid,integer,text,text,boolean,integer,integer), public.oda_kalk(), public.oda_ayril(uuid), public.oda_cikar(uuid,bigint) from public, anon, authenticated;
grant execute on function public.oda_hal(uuid), public.oda_listem(), public.oda_kur(text,text), public.oda_katil(text,text), public.oda_nabiz(uuid,integer,text,text,boolean,integer,integer), public.oda_kalk(), public.oda_ayril(uuid), public.oda_cikar(uuid,bigint) to authenticated;
notify pgrst, 'reload schema';
