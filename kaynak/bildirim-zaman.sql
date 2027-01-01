-- Zamanlayıcı (yalnız canlı Supabase'de çalışır): pg_cron ve pg_net gerekir. bildirim.sql ve "bildirim" fonksiyonundan sonra.
create extension if not exists pg_cron;
create extension if not exists pg_net;
create or replace function public.bildirim_topla() returns void
language plpgsql security definer set search_path = '' as $$
declare j uuid;
begin
  if public.bildirim_sirala() = 0 and (select acik is not null from public.bildirim_anahtar) then return; end if;
  insert into public.bildirim_jeton default values returning jeton into j;
  perform net.http_post(url := 'https://ckrcyayzskqmjlzklprr.supabase.co/functions/v1/bildirim', body := jsonb_build_object('jeton', j), headers := '{"Content-Type":"application/json"}'::jsonb, timeout_milliseconds := 20000);
end $$;
revoke all on function public.bildirim_topla() from public, anon, authenticated;
select cron.schedule('bildirim', '* * * * *', 'select public.bildirim_topla()');
select cron.schedule('bildirim_temizlik', '17 1 * * *', $$delete from cron.job_run_details where start_time < now() - interval '2 days'$$);
