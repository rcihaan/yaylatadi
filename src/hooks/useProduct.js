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
        .select(
          'id, name, slug, description, short_description, ingredients, volume, storage_info, usage_info, seo_title, seo_description, price, image_url, is_sellable, in_stock, categories(name, slug), product_images(id, image_url, sort_order), product_variants(id, label, price, in_stock, is_default, sort_order)'
        )
        .eq('slug', slug)
        .eq('is_active', true)
        .maybeSingle()

      if (iptal) return
      if (error) {
        setHata(error.message)
      } else if (data) {
        const galeri = [...(data.product_images || [])].sort((a, b) => a.sort_order - b.sort_order)
        // Seçenekler (250 ml / 500 ml gibi) yöneticinin belirlediği sırayla
        const secenekler = [...(data.product_variants || [])].sort(
          (a, b) => a.sort_order - b.sort_order || Number(a.price) - Number(b.price)
        )
        setUrun({ ...data, galeri, secenekler })
      } else {
        setUrun(null)
      }
      setYukleniyor(false)
    }

    getir()
    return () => {
      iptal = true
    }
  }, [slug])

  return { urun, yukleniyor, hata }
}