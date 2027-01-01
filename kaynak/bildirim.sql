-- Bildirimler. kocluk.sql'den sonra çalıştırılır. Dakikada bir bildirim_topla() çalışır, zamanı gelen varsa "bildirim" Edge Function'ını çağırır.
-- Fonksiyon veritabanına yalnız o çağrıya özel, tek kullanımlık jetonla erişir.
create table if not exists public.bildirim_anahtar(tek boolean primary key default true check (tek), acik text, gizli text);
insert into public.bildirim_anahtar(tek) values (true) on conflict do nothing;
create table if not exists public.bildirim_abone(
  no bigint generated always as identity primary key,
  uid uuid not null references auth.users(id) on delete cascade,
  uc text not null unique check (length(uc) < 1000 and uc ~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)+notify\.windows\.com)/'),
  p256dh text not null check (p256dh ~ '^[A-Za-z0-9_-]{80,100}$'), auth text not null check (auth ~ '^[A-Za-z0-9_-]{16,40}$'),
  at timestamptz not null default now());
create index if not exists bildirim_abone_uid on public.bildirim_abone(uid);
create table if not exists public.bildirim_ayar(
  uid uuid primary key references auth.users(id) on delete cascade,
  dilim text not null default 'Europe/Istanbul', sabah time, aksam time, deneme time, gunler smallint[] not null default '{}',
  koc boolean not null default true, son_sabah date, son_aksam date, son_deneme date);
create table if not exists public.bildirim_kuyruk(
  no bigint generated always as identity primary key, uid uuid not null references auth.users(id) on delete cascade,
  baslik text not null, metin text not null, yol text not null default 'panel', at timestamptz not null default now());
create table if not exists public.bildirim_giden(uid uuid not null references auth.users(id) on delete cascade, id text not null, at timestamptz not null default now(), primary key (uid, id));
create table if not exists public.bildirim_jeton(jeton uuid primary key default gen_random_uuid(), at timestamptz not null default now());
alter table public.koc_plan add column if not exists bildirildi boolean not null default true;
alter table public.koc_plan alter column bildirildi set default false;
alter table public.bildirim_anahtar enable row level security; alter table public.bildirim_abone enable row level security;
alter table public.bildirim_ayar enable row level security; alter table public.bildirim_kuyruk enable row level security;
alter table public.bildirim_giden enable row level security; alter table public.bildirim_jeton enable row level security;
revoke all on public.bildirim_anahtar, public.bildirim_abone, public.bildirim_ayar, public.bildirim_kuyruk, public.bildirim_giden, public.bildirim_jeton from public, anon, authenticated;

create or replace function public.bildirim_bak() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not public.kosul_ok() then raise exception 'EKSIK'; end if;
  return jsonb_build_object('acik', (select acik from public.bildirim_anahtar), 'cihaz', (select count(*) from public.bildirim_abone where uid = auth.uid()),
    'ayar', (select jsonb_build_object('sabah', to_char(sabah, 'HH24:MI'), 'aksam', to_char(aksam, 'HH24:MI'), 'deneme', to_char(deneme, 'HH24:MI'), 'gunler', gunler, 'koc', koc) from public.bildirim_ayar where uid = auth.uid()));
end $$;
create or replace function public.bildirim_kur(p_ayar jsonb, p_dilim text, p_uc text default null, p_p256dh text default null, p_auth text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); d text := case when exists (select 1 from pg_catalog.pg_timezone_names where name = p_dilim) then p_dilim else 'Europe/Istanbul' end; g smallint[];
begin
  if u is null or not public.kosul_ok() then raise exception 'EKSIK'; end if;
  select coalesce(array_agg(distinct x::smallint), '{}') into g from jsonb_array_elements_text(coalesce(p_ayar->'gunler', '[]'::jsonb)) x where x ~ '^[1-7]$';
  insert into public.bildirim_ayar as a (uid, dilim, sabah, aksam, deneme, gunler, koc) values (u, d, nullif(p_ayar->>'sabah', '')::time, nullif(p_ayar->>'aksam', '')::time, nullif(p_ayar->>'deneme', '')::time, g, coalesce((p_ayar->>'koc')::boolean, true))
    on conflict (uid) do update set dilim = excluded.dilim, sabah = excluded.sabah, aksam = excluded.aksam, deneme = excluded.deneme, gunler = excluded.gunler, koc = excluded.koc;
  if p_uc is not null then
    insert into public.bildirim_abone(uid, uc, p256dh, auth) values (u, p_uc, p_p256dh, p_auth) on conflict (uc) do update set uid = excluded.uid, p256dh = excluded.p256dh, auth = excluded.auth, at = now();
    delete from public.bildirim_abone where uid = u and no not in (select no from public.bildirim_abone where uid = u order by at desc limit 5);
  end if;
end $$;
create or replace function public.bildirim_sil(p_uc text) returns void
language plpgsql security definer set search_path = '' as $$ begin delete from public.bildirim_abone where uid = auth.uid() and uc = p_uc; end $$;
create or replace function public.bildirim_dene() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not public.kosul_ok() then raise exception 'EKSIK'; end if;
  if exists (select 1 from public.bildirim_kuyruk where uid = auth.uid()) then return; end if;
  insert into public.bildirim_kuyruk(uid, baslik, metin) values (auth.uid(), 'Bildirimler açık', 'Böyle haber vereceğiz.');
end $$;

-- Zamanı gelenleri kuyruğa koyar. Her bildirim günde bir kez, saatinden sonraki bir saat içinde.
create or replace function public.bildirim_sirala() returns integer
language plpgsql security definer set search_path = '' as $$
declare r record; yerel timestamp; g date; gs text; n integer; ilk text;
begin
  for r in select a.* from public.bildirim_ayar a where exists (select 1 from public.bildirim_abone b where b.uid = a.uid) loop
    yerel := now() at time zone r.dilim; g := yerel::date; gs := to_char(g, 'YYYY-MM-DD');
    if r.sabah is not null and r.son_sabah is distinct from g and yerel >= g + r.sabah and yerel < g + r.sabah + interval '1 hour' then
      update public.bildirim_ayar set son_sabah = g where uid = r.uid;
      select count(*), min(x.e->>'ders') filter (where x.s = 1) into n, ilk from (select e, row_number() over (order by o) s from public.docs d, jsonb_array_elements(case when jsonb_typeof(d.data->'blocks') = 'array' then d.data->'blocks' else '[]'::jsonb end) with ordinality t(e, o) where d.uid = r.uid and d.coll = 'plan' and d.id = gs and coalesce(e->>'done', '') <> 'true') x;
      insert into public.bildirim_kuyruk(uid, baslik, metin) values (r.uid, 'Günaydın', case when n > 0 then 'Bugün ' || n || ' dersin var. İlk sıra: ' || left(coalesce(ilk, ''), 40) else 'Bugünün planı boş. İki dakikada yaz.' end);
    end if;
    if r.aksam is not null and r.son_aksam is distinct from g and yerel >= g + r.aksam and yerel < g + r.aksam + interval '1 hour' then
      update public.bildirim_ayar set son_aksam = g where uid = r.uid;
      if not exists (select 1 from public.docs d where d.uid = r.uid and d.coll = 'log' and d.id = gs and jsonb_typeof(d.data->'lines') = 'array' and exists (select 1 from jsonb_array_elements_text(d.data->'lines') l where l !~* '^\s*\d+([.,]\d+)?\s*saat(\s*\d+\s*(dk|dakika))?\s*$')) then
        insert into public.bildirim_kuyruk(uid, baslik, metin, yol) values (r.uid, 'Bugün ne çalıştın?', 'Ajandana yaz, yarını planla.', 'ajanda');
      end if;
    end if;
    if r.deneme is not null and extract(isodow from g)::smallint = any (r.gunler) and r.son_deneme is distinct from g and yerel >= g + r.deneme and yerel < g + r.deneme + interval '1 hour' then
      update public.bildirim_ayar set son_deneme = g where uid = r.uid;
      if not exists (select 1 from public.docs d where d.uid = r.uid and d.coll = 'exams' and d.data->>'date' = gs) then
        insert into public.bildirim_kuyruk(uid, baslik, metin, yol) values (r.uid, 'Denemen nasıl geçti?', 'Doğru ve yanlış sayılarını gir, netini gör.', 'tyt');
      end if;
    end if;
    if r.koc then
      for ilk in select k.ad from public.koc_plan p join public.koc k on k.uid = p.koc where p.ogrenci = r.uid and not p.bildirildi and p.durum = 'bekliyor' group by k.ad loop
        insert into public.bildirim_kuyruk(uid, baslik, metin) values (r.uid, 'Yeni program', ilk || ' sana program gönderdi.');
      end loop;
    end if;
    update public.koc_plan set bildirildi = true where ogrenci = r.uid and not bildirildi;
    insert into public.bildirim_giden(uid, id) select r.uid, h.id from (
        select left(e->>'id', 60) || '|' || left(e->>'at', 30) id, case when e->>'at' ~ '^\d{4}-(0[1-9]|1[0-2])-([01]\d|2[0-8])T([01]\d|2[0-3]):[0-5]\d:[0-5]\d(\.\d+)?Z$' or e->>'at' ~ '^\d{4}-(0[13-9]|1[0-2])-(29|30)T([01]\d|2[0-3]):[0-5]\d:[0-5]\d(\.\d+)?Z$' or e->>'at' ~ '^\d{4}-(0[13578]|1[02])-31T([01]\d|2[0-3]):[0-5]\d:[0-5]\d(\.\d+)?Z$' then (e->>'at')::timestamptz end z, e->>'done' b
        from public.docs d, jsonb_array_elements(case when jsonb_typeof(d.data->'reminders') = 'array' then d.data->'reminders' else '[]'::jsonb end) e where d.uid = r.uid and d.coll = 'meta' and d.id = 'config') h
      where h.id is not null and h.z between now() - interval '15 minutes' and now() and coalesce(h.b, '') <> 'true' on conflict do nothing;
    insert into public.bildirim_kuyruk(uid, baslik, metin) select r.uid, 'Hatırlatma', left(coalesce(nullif(e->>'text', ''), 'Hatırlatman var'), 140)
      from public.docs d, jsonb_array_elements(case when jsonb_typeof(d.data->'reminders') = 'array' then d.data->'reminders' else '[]'::jsonb end) e, public.bildirim_giden v
      where d.uid = r.uid and d.coll = 'meta' and d.id = 'config' and v.uid = r.uid and v.at = now() and v.id = left(e->>'id', 60) || '|' || left(e->>'at', 30);
  end loop;
  delete from public.bildirim_giden where at < now() - interval '2 days';
  delete from public.bildirim_kuyruk where at < now() - interval '1 hour';
  delete from public.bildirim_jeton where at < now() - interval '5 minutes';
  return (select count(*) from public.bildirim_kuyruk);
end $$;
-- Edge Function'ın kullandıkları: jeton olmadan hiçbir şey vermez
create or replace function public.bildirim_al(p_jeton uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare j jsonb;
begin
  if not exists (select 1 from public.bildirim_jeton where jeton = p_jeton and at > now() - interval '5 minutes') then raise exception 'JETON'; end if;
  with k as (delete from public.bildirim_kuyruk where no > 0 returning *)
  select coalesce(jsonb_agg(jsonb_build_object('no', b.no, 'uc', b.uc, 'p256dh', b.p256dh, 'auth', b.auth, 'baslik', k.baslik, 'metin', k.metin, 'yol', k.yol)), '[]'::jsonb) into j from k join public.bildirim_abone b on b.uid = k.uid;
  return jsonb_build_object('liste', j, 'acik', (select acik from public.bildirim_anahtar), 'gizli', (select gizli from public.bildirim_anahtar));
end $$;
create or replace function public.bildirim_bitir(p_jeton uuid, p_olu bigint[], p_acik text default null, p_gizli text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.bildirim_jeton where jeton = p_jeton and at > now() - interval '5 minutes') then raise exception 'JETON'; end if;
  update public.bildirim_anahtar set acik = p_acik, gizli = p_gizli where acik is null and p_acik is not null and p_gizli is not null;
  delete from public.bildirim_abone where no = any (coalesce(p_olu, '{}'));
  if p_acik is null then delete from public.bildirim_jeton where jeton = p_jeton; end if;
end $$;
revoke all on function public.bildirim_bak(), public.bildirim_kur(jsonb,text,text,text,text), public.bildirim_sil(text), public.bildirim_dene(), public.bildirim_sirala(), public.bildirim_al(uuid), public.bildirim_bitir(uuid,bigint[],text,text) from public, anon, authenticated;
grant execute on function public.bildirim_bak(), public.bildirim_kur(jsonb,text,text,text,text), public.bildirim_sil(text), public.bildirim_dene() to authenticated;
grant execute on function public.bildirim_al(uuid), public.bildirim_bitir(uuid,bigint[],text,text) to anon;
notify pgrst, 'reload schema';
