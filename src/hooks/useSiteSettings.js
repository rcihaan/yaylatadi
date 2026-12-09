import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export const VARSAYILAN_AYARLAR = {
  hero_title: 'YAYLATADI',
  hero_text: 'Ürünlerimizi keşfedin. Kategorilere göz atın, beğendiğiniz ürünün detayına ulaşın.',
  hero_image_url: null,
  footer_text: 'Ürünlerimizi keşfedin.',
  contact_whatsapp: null,
  contact_phone: null,
  contact_email: null,
  contact_instagram: null,
  shop_enabled: false,
  shipping_fee: 0,
  free_shipping_threshold: null,
  announcement_text: null,
  announcement_link: null,
    announcements: [],
    popular_title: null,
  popular_text: null,
  trust_items: [],
  yuklendi: false,
}

let onbellek = null

function ayarlariGetir() {
  if (!onbellek) {
    onbellek = supabase
      .from('site_settings')
      .select(
        'hero_title, hero_text, hero_image_url, footer_text, contact_whatsapp, contact_phone, contact_email, contact_instagram, shop_enabled, shipping_fee, free_shipping_threshold, announcement_text, announcement_link, announcements, trust_items, popular_title, popular_text'
      )
      .eq('id', 1)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) onbellek = null // hata olduysa bir dahaki sefere tekrar dene
        return data
      })
  }
  return onbellek
}

// Yönetimde ayarlar kaydedilince çağrılır, site yeni veriyi okur
export function ayarOnbellekSifirla() {
  onbellek = null
}

export function useSiteSettings() {
  const [ayarlar, setAyarlar] = useState(VARSAYILAN_AYARLAR)

  useEffect(() => {
    let iptal = false
    ayarlariGetir().then((data) => {
      if (!iptal && data) setAyarlar({ ...data, yuklendi: true })
    })
    return () => {
      iptal = true
    }
  }, [])

  return ayarlar
}