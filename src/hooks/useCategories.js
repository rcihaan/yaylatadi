import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export function useCategories() {
  const [kategoriler, setKategoriler] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState(null)

  useEffect(() => {
    let iptal = false

    async function getir() {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name, slug, description, image_url')
        .eq('is_active', true)
        .order('sort_order', { ascending: true })
        .order('name')

      if (iptal) return
      if (error) setHata(error.message)
      else setKategoriler(data)
      setYukleniyor(false)
    }

    getir()
    return () => {
      iptal = true
    }
  }, [])

  return { kategoriler, yukleniyor, hata }
}
