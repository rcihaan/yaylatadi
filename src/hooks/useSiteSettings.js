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
  trust_items: [],
  popular_title: null,
  popular_text: null,
  why_title: null,
  why_text: null,
  why_items: [],
  discover_title: null,
  discover_text: null,
  story_title: null,
  story_text: null,
  story_image_url: null,
  new_title: null,
  new_text: null,
  howto_title: null,
  howto_text: null,
  howto_steps: [],
  faq_title: null,
  faq_items: [],
  seller_info: {},
  kvkk_info: {},
  yuklendi: false,
}

let onbellek = null

function ayarlariGetir() {
  if (!onbellek) {
    onbellek = supabase
      .from('site_settings')
      .select(
        'hero_title, hero_text, hero_image_url, footer_text, contact_whatsapp, contact_phone, contact_email, contact_instagram, shop_enabled, shipping_fee, free_shipping_threshold, announcement_text, announcement_link, announcements, trust_items, popular_title, popular_text, why_title, why_text, why_items, discover_title, discover_text, story_title, story_text, story_image_url, new_title, new_text, howto_title, howto_text, howto_steps, faq_title, faq_items, seller_info, kvkk_info'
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

const metin = (d) => (typeof d === 'string' ? d : '')

// Ayarlardaki satıcı bilgilerini güvenli bir nesneye çevirir
export function saticiOku(ayar) {
  const d = ayar?.seller_info && typeof ayar.seller_info === 'object' ? ayar.seller_info : {}
  return {
    unvan: metin(d.unvan),
    adres: metin(d.adres),
    vergiDairesi: metin(d.vergiDairesi),
    vergiNo: metin(d.vergiNo),
    mersis: metin(d.mersis),
    telefon: metin(d.telefon),
    eposta: metin(d.eposta),
    kargoFirmasi: metin(d.kargoFirmasi),
    kargoyaVerme: metin(d.kargoyaVerme),
    iadeKargoNotu: metin(d.iadeKargoNotu),
    iadeDisi: Array.isArray(d.iadeDisi) ? d.iadeDisi.filter((x) => typeof x === 'string' && x.trim()) : [],
    sonGuncelleme: metin(d.sonGuncelleme),
  }
}

// Ayarlardaki KVKK (veri sorumlusu) bilgilerini güvenli bir nesneye çevirir
export function kvkkOku(ayar) {
  const d = ayar?.kvkk_info && typeof ayar.kvkk_info === 'object' ? ayar.kvkk_info : {}
  return {
    unvan: metin(d.unvan),
    adres: metin(d.adres),
    eposta: metin(d.eposta),
    sonGuncelleme: metin(d.sonGuncelleme),
  }
}
