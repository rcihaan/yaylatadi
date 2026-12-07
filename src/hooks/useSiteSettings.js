import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export const VARSAYILAN_AYARLAR = {
  hero_title: 'YAYLATADI',
  hero_text: 'Ürünlerimizi keşfedin. Kategorilere göz atın, beğendiğiniz ürünün detayına ulaşın.',
  hero_image_url: null,
  footer_text: 'Ürünlerimizi keşfedin.',
}

export function useSiteSettings() {
  const [ayarlar, setAyarlar] = useState(VARSAYILAN_AYARLAR)

  useEffect(() => {
    let iptal = false
    supabase
      .from('site_settings')
      .select('hero_title, hero_text, hero_image_url, footer_text')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data }) => {
        if (!iptal && data) setAyarlar(data)
      })
    return () => {
      iptal = true
    }
  }, [])

  return ayarlar
}
