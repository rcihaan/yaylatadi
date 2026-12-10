import { useEffect } from 'react'

// Sayfa başlığını, açıklamasını ve "canonical" adresini ayarlar
export function useSayfaBasligi(baslik, aciklama) {
  useEffect(() => {
    const eskiBaslik = document.title
    document.title = baslik

    const meta = document.querySelector('meta[name="description"]')
    const eskiAciklama = meta?.getAttribute('content')
    if (meta && aciklama) meta.setAttribute('content', aciklama)

    // Canonical: aynı sayfanın farklı adreslerle (sorgu parametresi vb.) sayılmasını önler
    const taban = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, '')
    let canonical = document.querySelector('link[rel="canonical"]')
    const canonicalVardi = !!canonical
    const eskiCanonical = canonical?.getAttribute('href')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.setAttribute('rel', 'canonical')
      document.head.appendChild(canonical)
    }
    canonical.setAttribute('href', taban + window.location.pathname)

    return () => {
      document.title = eskiBaslik
      if (meta && eskiAciklama != null) meta.setAttribute('content', eskiAciklama)
      if (canonicalVardi) canonical.setAttribute('href', eskiCanonical)
      else canonical.remove()
    }
  }, [baslik, aciklama])
}
