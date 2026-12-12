import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

// Arama metnindeki sorguyu bozabilecek karakterleri temizler
function aramaTemizle(metin) {
  return (metin || '')
    .replace(/[%,()*\\_"'.:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60)
}

// [sütun, artan mı]
const SIRALAMALAR = {
  sirali: [['sort_order', true], ['created_at', false]],
  yeni: [['created_at', false]],
  'ad-az': [['name', true]],
  'ad-za': [['name', false]],
  'fiyat-artan': [['price', true], ['created_at', false]],
  'fiyat-azalan': [['price', false], ['created_at', false]],
}

export function useProducts({
  kategoriSlug = null,
  sadeceOneCikan = false,
  sadecePopuler = false,
  sadeceYeni = false,
  sadeceStokta = false,
  limit = null,
  yeniGun = null,
  arama = '',
  siralama = 'sirali',
} = {}) {
  const [urunler, setUrunler] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState(null)

  useEffect(() => {
    let iptal = false

    async function getir() {
      setYukleniyor(true)
      setHata(null)

      let sorgu = supabase
        .from('products')
        .select(
          kategoriSlug
            ? 'id, name, slug, description, short_description, price, image_url, is_featured, is_sellable, in_stock, categories!inner(name, slug), product_variants(id)'
            : 'id, name, slug, description, short_description, price, image_url, is_featured, is_sellable, in_stock, categories(name, slug), product_variants(id)'
        )
        .eq('is_active', true)

      for (const [sutun, artan] of SIRALAMALAR[siralama] || SIRALAMALAR.sirali) {
        // Fiyatı olmayan ürünler fiyat sıralamasında hep sonda kalır
        sorgu = sorgu.order(sutun, { ascending: artan, nullsFirst: false })
      }

      if (kategoriSlug) sorgu = sorgu.eq('categories.slug', kategoriSlug)
      if (sadeceOneCikan) sorgu = sorgu.eq('is_featured', true)
      if (sadecePopuler) sorgu = sorgu.eq('is_popular', true)
      if (sadeceYeni) sorgu = sorgu.eq('is_new', true)
      if (sadeceStokta) sorgu = sorgu.eq('in_stock', true)
      if (yeniGun) {
        const sinir = new Date(Date.now() - yeniGun * 24 * 60 * 60 * 1000).toISOString()
        sorgu = sorgu.gte('created_at', sinir)
      }

      const temiz = aramaTemizle(arama)
      if (temiz) {
        sorgu = sorgu.or(`name.ilike.*${temiz}*,description.ilike.*${temiz}*`)
      }

      if (limit) sorgu = sorgu.limit(limit)

      const { data, error } = await sorgu

      if (iptal) return
      if (error) setHata(error.message)
      else setUrunler(data)
      setYukleniyor(false)
    }

    getir()
    return () => {
      iptal = true
    }
  }, [kategoriSlug, sadeceOneCikan, sadecePopuler, sadeceYeni, sadeceStokta, limit, yeniGun, arama, siralama])

  return { urunler, yukleniyor, hata }
}
