-- YAYLATADI: Ürün seçenekleri (250 ml / 500 ml / 1 lt gibi, her birinin kendi fiyatı) (2026-12-12)
-- Supabase SQL Editor'da çalıştırın. Tekrar çalıştırılabilir. Seçeneği olmayan ürünler eskisi gibi satılır.
-- Fiyat ve stok her zaman veritabanındaki seçenekten hesaplanır (istemciden gelen fiyata güvenilmez).

begin;

-- 1) Seçenekler tablosu
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  label text not null check (char_length(btrim(label)) between 1 and 30),
  price numeric(10,2) not null check (price > 0),
  in_stock boolean not null default true,
  is_default boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists product_variants_product_id_idx on public.product_variants(product_id);
-- Bir ürünün en fazla bir varsayılan seçeneği olur
create unique index if not exists product_variants_tek_varsayilan_idx
  on public.product_variants(product_id) where is_default;
-- Aynı üründe aynı etiket iki kez olmasın
create unique index if not exists product_variants_etiket_idx
  on public.product_variants(product_id, lower(btrim(label)));

alter table public.product_variants enable row level security;

drop policy if exists "ziyaretci aktif urun seceneklerini okur" on public.product_variants;
create policy "ziyaretci aktif urun seceneklerini okur"
  on public.product_variants for select
  to anon, authenticated
  using (exists (
    select 1 from public.products p
    where p.id = product_variants.product_id and p.is_active = true
  ));

drop policy if exists "admin tum urun seceneklerini okur" on public.product_variants;
create policy "admin tum urun seceneklerini okur"
  on public.product_variants for select to authenticated using (public.is_admin());

drop policy if exists "admin urun secenegi ekler" on public.product_variants;
create policy "admin urun secenegi ekler"
  on public.product_variants for insert to authenticated with check (public.is_admin());

drop policy if exists "admin urun secenegi gunceller" on public.product_variants;
create policy "admin urun secenegi gunceller"
  on public.product_variants for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin urun secenegi siler" on public.product_variants;
create policy "admin urun secenegi siler"
  on public.product_variants for delete to authenticated using (public.is_admin());

grant select on public.product_variants to anon, authenticated;
grant insert, update, delete on public.product_variants to authenticated;

-- 2) Sipariş kalemlerine seçenek bilgisi (eski siparişlerde boş kalır)
alter table public.order_items
  add column if not exists variant_id uuid references public.product_variants(id) on delete set null,
  add column if not exists variant_label text;

-- 2b) Ürünün "price" alanı her zaman varsayılan seçeneğin fiyatı olsun
--     (katalog, arama, fiyat sıralaması ve Google verisi bu alanı kullanır).
--     Varsayılan seçenek yoksa en düşük fiyatlı seçenek esas alınır.
create or replace function public.urun_fiyatini_esitle()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_urun uuid := coalesce(new.product_id, old.product_id);
  v_fiyat numeric(10,2);
begin
  select price into v_fiyat
  from public.product_variants
  where product_id = v_urun
  order by is_default desc, price asc, sort_order asc
  limit 1;

  if v_fiyat is not null then
    update public.products set price = v_fiyat where id = v_urun and price is distinct from v_fiyat;
  end if;
  return null;
end;
$$;

revoke all on function public.urun_fiyatini_esitle() from public, anon, authenticated;

drop trigger if exists product_variants_fiyat_esitle on public.product_variants;
create trigger product_variants_fiyat_esitle
  after insert or update or delete on public.product_variants
  for each row execute function public.urun_fiyatini_esitle();

-- 3) Sepet özeti: artık ürün + seçenek birlikte gruplanır
drop function if exists public.sepet_ozeti(jsonb);
create function public.sepet_ozeti(p_items jsonb)
returns table (id uuid, variant_id uuid, qty int)
language sql
immutable
set search_path = ''
as $$
  select (e->>'id')::uuid,
         nullif(e->>'variant_id', '')::uuid,
         sum((e->>'qty')::int)::int
  from jsonb_array_elements(p_items) e
  group by 1, 2
$$;

-- 4) Sipariş oluşturma: fiyat ve stok seçenekten hesaplanır
create or replace function public.create_order(
  p_items jsonb, p_name text, p_email text, p_phone text,
  p_address text, p_city text, p_district text, p_note text
)
returns table (o_id uuid, o_token uuid, o_no bigint, o_total numeric)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_set public.site_settings%rowtype;
  v_distinct int;
  v_valid int;
  v_subtotal numeric(10,2);
  v_shipping numeric(10,2);
  v_order public.orders%rowtype;
begin
  select * into v_set from public.site_settings where id = 1;
  if not found or not v_set.shop_enabled then
    raise exception 'SATIS_KAPALI';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 50 then
    raise exception 'SEPET_GECERSIZ';
  end if;

  if exists (
    select 1 from jsonb_array_elements(p_items) e
    where coalesce((e->>'qty')::int, 0) not between 1 and 10
  ) then
    raise exception 'SEPET_GECERSIZ';
  end if;

  if (select count(*) from public.orders where created_at > now() - interval '10 minutes') >= 30 then
    raise exception 'COK_FAZLA_ISTEK';
  end if;

  select count(*) into v_distinct from public.sepet_ozeti(p_items);

  -- Geçerli satır: ürün satışta; seçeneği olan üründe geçerli ve stokta bir seçenek şart,
  -- seçeneği olmayan üründe seçenek verilmemeli. Fiyat seçenekten ya da üründen gelir.
  select count(*), coalesce(sum(coalesce(v.price, p.price) * s.qty), 0)
    into v_valid, v_subtotal
  from public.sepet_ozeti(p_items) s
  join public.products p on p.id = s.id
  left join public.product_variants v on v.id = s.variant_id and v.product_id = p.id
  where p.is_active and p.is_sellable and p.in_stock
    and s.qty <= 10
    and coalesce(v.price, p.price) > 0
    and (
      (exists (select 1 from public.product_variants x where x.product_id = p.id)
        and v.id is not null and v.in_stock)
      or
      (not exists (select 1 from public.product_variants x where x.product_id = p.id)
        and s.variant_id is null)
    );

  if v_valid = 0 or v_valid <> v_distinct then
    raise exception 'URUN_UYGUN_DEGIL';
  end if;

  v_shipping := case
    when v_set.free_shipping_threshold is not null and v_subtotal >= v_set.free_shipping_threshold then 0
    else v_set.shipping_fee
  end;

  insert into public.orders (
    customer_name, customer_email, customer_phone, shipping_address,
    shipping_city, shipping_district, note, subtotal, shipping_fee, total
  ) values (
    btrim(p_name), btrim(p_email), btrim(p_phone), btrim(p_address),
    btrim(p_city), btrim(p_district), nullif(btrim(coalesce(p_note, '')), ''),
    v_subtotal, v_shipping, v_subtotal + v_shipping
  )
  returning * into v_order;

  insert into public.order_items
    (order_id, product_id, variant_id, variant_label, product_name, unit_price, quantity, line_total)
  select v_order.id, p.id, v.id, v.label,
         case when v.id is not null then p.name || ' (' || v.label || ')' else p.name end,
         coalesce(v.price, p.price), s.qty, coalesce(v.price, p.price) * s.qty
  from public.sepet_ozeti(p_items) s
  join public.products p on p.id = s.id
  left join public.product_variants v on v.id = s.variant_id and v.product_id = p.id;

  return query select v_order.id, v_order.access_token, v_order.order_no, v_order.total;
end;
$$;

-- 5) Yetkiler: yalnızca create_order ziyaretciye açık
revoke all on function public.sepet_ozeti(jsonb) from public, anon, authenticated;
revoke all on function public.create_order(jsonb,text,text,text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.create_order(jsonb,text,text,text,text,text,text,text) to anon, authenticated;

commit;
