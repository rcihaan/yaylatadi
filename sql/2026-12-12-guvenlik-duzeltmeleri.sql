-- YAYLATADI: Supabase güvenlik ve performans düzeltmeleri (2026-12-12)
-- Supabase SQL Editor'da çalıştırın. Tekrar çalıştırılabilir; sitenin çalışmasını etkilemez.

begin;

-- 1) search_path uyarısı: fonksiyonların arama yolunu sabitle
alter function public.sepet_ozeti(jsonb) set search_path = '';
alter function public.slug_degistirme_engelle() set search_path = '';

-- 2) order_items.product_id için indeks (ürün silinirken hızlı arama)
create index if not exists order_items_product_id_idx
  on public.order_items (product_id);

-- 3) admin_users kuralı: auth.uid() her satırda değil, bir kez hesaplansın
drop policy if exists "kendi admin kaydini oku" on public.admin_users;
create policy "kendi admin kaydini oku" on public.admin_users
  for select to authenticated
  using (user_id = (select auth.uid()));

-- 4) Tetikleyici fonksiyonları dışarıdan (API ile) çağrılamasın.
--    Tetikleyiciler çalışmaya devam eder; izin yalnızca doğrudan çağrı içindir.
revoke execute on function public.mesaj_hiz_siniri() from public, anon, authenticated;
revoke execute on function public.slug_degistirme_engelle() from public, anon, authenticated;
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

commit;

-- Kontrol: aşağıdaki sorgu 3 fonksiyon için de false, false göstermeli
-- select p.proname,
--        has_function_privilege('anon', p.oid, 'execute') as anon,
--        has_function_privilege('authenticated', p.oid, 'execute') as authenticated
-- from pg_proc p join pg_namespace n on n.oid = p.pronamespace
-- where n.nspname = 'public'
--   and p.proname in ('mesaj_hiz_siniri', 'slug_degistirme_engelle', 'rls_auto_enable');
