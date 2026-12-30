-- Yapay zekâ veri izni kaldırıldı (30 Aralık 2026). Yalnız sunucu.sql'in eski hali çalışmış projede bir kez çalıştırılır.
begin;
drop view if exists public.egitim_verisi;
drop function if exists public.veri_izni_ver(boolean, text);
create or replace function public.kosul_kabul(p_yetiskin boolean, p_surum text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or p_yetiskin is null or coalesce(p_surum,'') = '' then raise exception 'EKSIK'; end if;
  insert into public.profil(uid, yetiskin, kosul_surum) values (auth.uid(), p_yetiskin, p_surum)
  on conflict (uid) do update set yetiskin = excluded.yetiskin, kosul_surum = excluded.kosul_surum, kosul_at = now();
  insert into public.izin_kaydi(uid, ne, deger, surum) values (auth.uid(), 'kosul', true, p_surum);
end $$;
alter table public.profil drop constraint if exists izin_yetiskin;
alter table public.profil drop column if exists veri_izni, drop column if exists veri_surum, drop column if exists veri_at, drop column if exists takma;
commit;
notify pgrst, 'reload schema';
