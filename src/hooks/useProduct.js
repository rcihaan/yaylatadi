import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export function useProduct(slug) {
  const [urun, setUrun] = useState(null)
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState(null)

  useEffect(() => {
    let iptal = false

    async function getir() {
      setYukleniyor(true)
      setHata(null)
      setUrun(null)

      const { data, error } = await supabase
        .from('products')
        .select('id, name, slug, description, price, image_url, categories(name, slug)')
        .eq('slug', slug)
        .eq('is_active', true)
        .maybeSingle()

      if (iptal) return
      if (error) setHata(error.message)
      else setUrun(data) // ürün yoksa data = null olur
      setYukleniyor(false)
    }

    getir()
    return () => {
      iptal = true
    }
  }, [slug])

  return { urun, yukleniyor, hata }
}
