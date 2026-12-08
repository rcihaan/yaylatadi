import { useEffect } from 'react'
import { urunBaglantisi } from '../utils/qr'

// Google'ın ürünü anlaması için sayfaya görünmez bir veri bloğu ekler
export function useUrunJsonLd(urun) {
  useEffect(() => {
    if (!urun) return

    const adres = urunBaglantisi(urun.slug)
    const gorseller = [urun.image_url, ...(urun.galeri || []).map((g) => g.image_url)].filter(Boolean)

    const veri = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: urun.name,
      description: (urun.seo_description || urun.short_description || urun.description || '').slice(0, 300),
      url: adres,
      brand: { '@type': 'Brand', name: 'YaylaTadı' },
    }
    if (gorseller.length > 0) veri.image = gorseller
    if (urun.categories?.name) veri.category = urun.categories.name
    if (urun.price !== null && urun.price !== undefined) {
      veri.offers = {
        '@type': 'Offer',
        url: adres,
        price: String(urun.price),
        priceCurrency: 'TRY',
      }
    }

    const betik = document.createElement('script')
    betik.type = 'application/ld+json'
    betik.text = JSON.stringify(veri)
    document.head.appendChild(betik)

    return () => betik.remove()
  }, [urun])
}
