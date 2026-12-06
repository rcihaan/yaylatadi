import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export function useProducts({ kategoriSlug = null, sadeceOneCikan = false, limit = null } = {}) {
  const [urunler, setUrunler] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState(null)

  useEffect(() => {
    let iptal = false

    async function getir() {
      setYukleniyor(true)
      setHata(null)

      // Kategori seçiliyse "categories!inner" ile sadece o kategorideki ürünleri getiriyoruz
      let sorgu = supabase
        .from('products')
        .select(
          kategoriSlug
            ? 'id, name, slug, description, price, image_url, is_featured, categories!inner(name, slug)'
            : 'id, name, slug, description, price, image_url, is_featured, categories(name, slug)'
        )
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      if (kategoriSlug) sorgu = sorgu.eq('categories.slug', kategoriSlug)
      if (sadeceOneCikan) sorgu = sorgu.eq('is_featured', true)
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
  }, [kategoriSlug, sadeceOneCikan, limit])

  return { urunler, yukleniyor, hata }
}
