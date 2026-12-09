import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

let onbellek = null

// Yönetimde banner değişince çağrılır, site yeni veriyi okur
export function bannerOnbellekSifirla() {
  onbellek = null
}

export function useBanners() {
  const [durum, setDurum] = useState({ bannerlar: [], yukleniyor: true })

  useEffect(() => {
    let iptal = false

    if (!onbellek) {
      onbellek = supabase
        .from('banners')
        .select('id, title, subtitle, button_text, link_url, image_url, mobile_image_url')
        .eq('is_active', true)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false })
        .then(({ data, error }) => {
          if (error || !data) {
            onbellek = null
            return []
          }
          return data
        })
    }

    onbellek.then((d) => {
      if (!iptal) setDurum({ bannerlar: d, yukleniyor: false })
    })

    return () => {
      iptal = true
    }
  }, [])

  return durum
}
