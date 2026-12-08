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

const SIRALAMALAR = {
  yeni: { sutun: 'created_at', artan: false },
  'ad-az': { sutun: 'name', artan: true },
  'ad-za': { sutun: 'name', artan: false },
}

export function useProducts({
  kategoriSlug = null,
  sadeceOneCikan = false,
  limit = null,
  arama = '',
  siralama = 'yeni',
} = {}) {
  const [urunler, setUrunler] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState(null)

  useEffect(() => {
    let iptal = false

    async function getir() {
      setYukleniyor(true)
      setHata(null)

      const sira = SIRALAMALAR[siralama] || SIRALAMALAR.yeni

      let sorgu = supabase
        .from('products')
        .select(
          kategoriSlug
                        ? 'id, name, slug, description, short_description, price, image_url, is_featured, categories!inner(name, slug)'
            : 'id, name, slug, description, short_description, price, image_url, is_featured, categories(name, slug)'
        )
        .eq('is_active', true)
        .order(sira.sutun, { ascending: sira.artan })

      if (kategoriSlug) sorgu = sorgu.eq('categories.slug', kategoriSlug)
      if (sadeceOneCikan) sorgu = sorgu.eq('is_featured', true)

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
  }, [kategoriSlug, sadeceOneCikan, limit, arama, siralama])

  return { urunler, yukleniyor, hata }
}
