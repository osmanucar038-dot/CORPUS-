-- Yapay zekâ bağlantısı: her kullanıcı kendi anahtarını üretir, anahtar yalnız onun verisini açar.
-- sunucu.sql'den sonra çalıştırılır. Yeniden çalıştırmak zarar vermez.
create table if not exists public.yz_anahtar(
  no bigint generated always as identity primary key,
  uid uuid not null references auth.users(id) on delete cascade,
  ad text not null check (length(ad) between 1 and 60),
  ozet text not null unique,
  yaz boolean not null default false,
  created_at timestamptz not null default now(),
  son timestamptz);
create index if not exists yz_anahtar_uid on public.yz_anahtar(uid);
create table if not exists public.yz_gecmis(
  no bigint generated always as identity primary key,
  uid uuid not null references auth.users(id) on delete cascade,
  ad text not null, coll text not null, id text not null,
  eski jsonb, yeni jsonb, at timestamptz not null default now());
create index if not exists yz_gecmis_uid on public.yz_gecmis(uid, no desc);

alter table public.yz_anahtar enable row level security;
alter table public.yz_gecmis enable row level security;
drop policy if exists kendi on public.yz_anahtar;
create policy kendi on public.yz_anahtar for select to authenticated using (uid = (select auth.uid()));
drop policy if exists sil on public.yz_anahtar;
create policy sil on public.yz_anahtar for delete to authenticated using (uid = (select auth.uid()));
drop policy if exists kendi on public.yz_gecmis;
create policy kendi on public.yz_gecmis for select to authenticated using (uid = (select auth.uid()));
drop policy if exists sil on public.yz_gecmis;
create policy sil on public.yz_gecmis for delete to authenticated using (uid = (select auth.uid()));

-- Anahtar bir kez gösterilir, veritabanında yalnız özeti durur
create or replace function public.yz_anahtar_ac(p_ad text, p_yaz boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare k text;
begin
  if auth.uid() is null or not public.kosul_ok() then raise exception 'EKSIK'; end if;
  if (select count(*) from public.yz_anahtar where uid = auth.uid()) >= 5 then raise exception 'ANAHTAR_SINIRI'; end if;
  k := 'cs_' || replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into public.yz_anahtar(uid, ad, ozet, yaz) values (auth.uid(), left(coalesce(nullif(trim(p_ad), ''), 'Yapay zekâ'), 60), encode(sha256(convert_to(k, 'UTF8')), 'hex'), coalesce(p_yaz, false));
  return k;
end $$;

create or replace function public.yz_denetle(c text, i text, d jsonb) returns text
language sql immutable set search_path = '' as $$
  select case
    when c not in ('exams','log','plan','defter','tipler','meta') then 'Bilinmeyen koleksiyon'
    when i is null or length(i) not between 1 and 120 or i like '%/%' then 'Kimlik hatalı'
    when c = 'meta' and i <> 'config' then 'meta içinde yalnız config değişir'
    when d is null or jsonb_typeof(d) <> 'object' then 'Veri bir nesne olmalı'
    when c = 'exams' and (coalesce(d->>'kind','') not in ('TYT','AYT','BRANS','IB') or coalesce(jsonb_typeof(d->'scores'),'') <> 'array' or coalesce(jsonb_typeof(d->'mistakes'),'') <> 'array') then 'Denemede kind (TYT, AYT, BRANS, IB), scores ve mistakes olmalı'
    when c in ('log','plan') and i !~ '^\d{4}-\d\d-\d\d$' then 'Kimlik YYYY-AA-GG olmalı'
    when c = 'log' and coalesce(jsonb_typeof(d->'items'),'') <> 'array' then 'Ajanda gününde items listesi olmalı'
    when c = 'plan' and coalesce(jsonb_typeof(d->'blocks'),'') <> 'array' then 'Planda blocks listesi olmalı'
    when c = 'meta' and d ? 'series' and jsonb_typeof(d->'series') <> 'array' then 'series liste olmalı'
    when c = 'meta' and d ? 'topics' and jsonb_typeof(d->'topics') <> 'object' then 'topics nesne olmalı'
  end $$;

create or replace function public.yz_islem(p_anahtar text, p_ne text, p_arg jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare a public.yz_anahtar; c text := p_arg->>'koleksiyon'; i text := p_arg->>'kimlik'; d jsonb := p_arg->'veri'; e jsonb; h text; l int;
begin
  select * into a from public.yz_anahtar where ozet = encode(sha256(convert_to(coalesce(p_anahtar,''), 'UTF8')), 'hex');
  if not found then return '{"hata":"ANAHTAR"}'; end if;
  update public.yz_anahtar set son = now() where no = a.no and (son is null or son < now() - interval '1 minute');
  if p_ne = 'kim' then return jsonb_build_object('ad', a.ad, 'yaz', a.yaz); end if;
  if p_ne = 'ozet' then
    return jsonb_build_object('sayilar', (select coalesce(jsonb_object_agg(x.coll, x.n), '{}'::jsonb) from (select coll, count(*) n from public.docs where uid = a.uid group by coll) x),
      'seriler', (select data->'series' from public.docs where uid = a.uid and coll = 'meta' and id = 'config')); end if;
  if p_ne = 'listele' then
    l := least(greatest(coalesce((p_arg->>'sinir')::int, 20), 1), 50);
    return jsonb_build_object('kayitlar', (select coalesce(jsonb_agg(x.k), '[]'::jsonb) from (
      select jsonb_build_object('kimlik', id, 'veri', case when c = 'exams' and not coalesce((p_arg->>'tam')::boolean, false)
          then jsonb_build_object('kind', data->'kind', 'name', data->'name', 'publisher', data->'publisher', 'series', data->'series', 'no', data->'no', 'date', data->'date', 'scores', data->'scores',
            'yanlis_kaydi', case jsonb_typeof(data->'mistakes') when 'array' then jsonb_array_length(data->'mistakes') else 0 end) else data end) k
      from public.docs where uid = a.uid and coll = c
        and (p_arg->>'baslangic' is null or coalesce(data->>'date', data->>'created', id) >= p_arg->>'baslangic')
        and (p_arg->>'bitis' is null or coalesce(data->>'date', data->>'created', id) <= p_arg->>'bitis')
      order by coalesce(data->>'date', data->>'created', id) desc, id desc
      limit l offset greatest(coalesce((p_arg->>'atla')::int, 0), 0)) x)); end if;
  select data into e from public.docs where uid = a.uid and coll = c and id = i;
  if p_ne = 'oku' then return case when e is null then '{"hata":"Kayıt yok"}'::jsonb else jsonb_build_object('kimlik', i, 'veri', e) end; end if;

  if p_ne not in ('ekle','guncelle','yanlis_ekle','sil') then return '{"hata":"Bilinmeyen işlem"}'; end if;
  if not a.yaz then return '{"hata":"Bu bağlantı yalnız okuyabilir"}'; end if;
  if (select count(*) from public.yz_gecmis where uid = a.uid and at > now() - interval '1 hour') >= 300 then return '{"hata":"Saatlik yazma sınırı doldu"}'; end if;
  if p_ne = 'sil' then
    if c = 'meta' then return '{"hata":"Ayarlar silinemez"}'; end if;
    if e is null then return '{"hata":"Kayıt yok"}'; end if;
    delete from public.docs where uid = a.uid and coll = c and id = i; d := null;
  else
    if p_ne = 'ekle' and e is not null then return '{"hata":"Bu kimlikte kayıt var, guncelle kullan"}'; end if;
    if p_ne <> 'ekle' and e is null and not (c = 'meta' and i = 'config' and p_ne = 'guncelle') then return '{"hata":"Kayıt yok"}'; end if;
    if p_ne = 'yanlis_ekle' then
      if c <> 'exams' or coalesce(jsonb_typeof(d),'') <> 'array' then return '{"hata":"Yanlışlar liste olmalı"}'; end if;
      d := jsonb_set(e, '{mistakes}', coalesce(e->'mistakes', '[]'::jsonb) || d);
    elsif p_ne = 'guncelle' then
      if d is null or jsonb_typeof(d) <> 'object' then return '{"hata":"Veri bir nesne olmalı"}'; end if;
      if c = 'meta' then d := d - 'temaV' - 'skin'; if d ? 'topics' and jsonb_typeof(d->'topics') = 'object' then d := jsonb_set(d, '{topics}', coalesce(e->'topics', '{}'::jsonb) || (d->'topics')); end if; end if;
      d := coalesce(e, '{}'::jsonb) || d;
    end if;
    h := public.yz_denetle(c, i, d); if h is not null then return jsonb_build_object('hata', h); end if;
    d := d || jsonb_build_object('updatedBy', 'yapay zekâ', 'updatedAt', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'));
    begin
      insert into public.docs(uid, coll, id, data) values (a.uid, c, i, d) on conflict (uid, coll, id) do update set data = excluded.data;
    exception when check_violation then return '{"hata":"Kayıt çok büyük ya da hatalı"}'; when raise_exception then return '{"hata":"Kayıt sınırı doldu"}'; end;
  end if;
  insert into public.yz_gecmis(uid, ad, coll, id, eski, yeni) values (a.uid, a.ad, c, i, e, d);
  delete from public.yz_gecmis where uid = a.uid and no <= (select no from public.yz_gecmis where uid = a.uid order by no desc offset 400 limit 1);
  return jsonb_build_object('tamam', true, 'kimlik', i);
exception when invalid_text_representation or numeric_value_out_of_range then return '{"hata":"Parametre hatalı"}';
end $$;

revoke all on public.yz_anahtar, public.yz_gecmis from public, anon, authenticated;
grant select (no, ad, yaz, created_at, son, uid), delete on public.yz_anahtar to authenticated;
grant select, delete on public.yz_gecmis to authenticated;
revoke all on function public.yz_anahtar_ac(text,boolean), public.yz_denetle(text,text,jsonb), public.yz_islem(text,text,jsonb) from public, anon, authenticated;
grant execute on function public.yz_anahtar_ac(text,boolean) to authenticated;
grant execute on function public.yz_islem(text,text,jsonb) to anon;
notify pgrst, 'reload schema';
