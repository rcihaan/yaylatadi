import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const onbellekler = {}

// Yönetimde banner değişince çağrılır, site yeni veriyi okur
export function bannerOnbellekSifirla() {
  Object.keys(onbellekler).forEach((k) => delete onbellekler[k])
}

export function useBanners(yer = 'hero') {
  const [durum, setDurum] = useState({ bannerlar: [], yukleniyor: true })

  useEffect(() => {
    let iptal = false

    if (!onbellekler[yer]) {
      onbellekler[yer] = supabase
        .from('banners')
        .select('id, title, subtitle, button_text, link_url, image_url, image_focus_x, image_focus_y, image_zoom, mobile_image_url, mobile_focus_x, mobile_focus_y, mobile_zoom')
        .eq('is_active', true)
        .eq('placement', yer)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false })
        .then(({ data, error }) => {
          if (error || !data) {
            delete onbellekler[yer]
            return []
          }
          return data
        })
    }

    onbellekler[yer].then((d) => {
      if (!iptal) setDurum({ bannerlar: d, yukleniyor: false })
    })

    return () => {
      iptal = true
    }
  }, [yer])

  return durum
}
