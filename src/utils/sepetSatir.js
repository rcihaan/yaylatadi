// Sepet, çekmece ve ödeme sayfasının ortak kullandığı sepet satırı yardımcıları.
// Fiyat burada yalnızca gösterim içindir; kesin tutarı create_order veritabanında hesaplar.

// Sepet satırları için ürünle birlikte seçenekleri de çeken alan listesi
export const SEPET_URUN_ALANLARI =
  'id, name, slug, price, image_url, is_sellable, in_stock, product_variants(id, label, price, in_stock)'

// Sepet satırının benzersiz anahtarı: ürün + seçenek
export const satirAnahtari = (o) => `${o.id}:${o.variantId ?? ''}`

// Sepetteki farklı ürün kimlikleri (sorgu için, sıralı ve tekrarsız)
export const urunIdAnahtari = (items) => [...new Set(items.map((o) => o.id))].sort().join(',')

// Bir sepet satırını ürün bilgisiyle eşleştirir: seçenek, birim fiyat ve varsa sorun metni
export function satirCoz(o, p) {
  const satir = { ...o, p, v: null, fiyat: null, sorun: '' }

  if (!p || !p.is_sellable) return { ...satir, sorun: 'Bu ürün artık satışta değil.' }
  if (!p.in_stock) return { ...satir, sorun: 'Bu ürün şu an tükendi.' }

  const secenekler = p.product_variants ?? []
  let v = null
  if (secenekler.length > 0) {
    v = secenekler.find((x) => x.id === o.variantId) ?? null
    if (!v) return { ...satir, sorun: 'Bu seçenek artık mevcut değil, lütfen kaldırın.' }
    if (!v.in_stock) return { ...satir, v, sorun: 'Bu seçenek şu an tükendi, lütfen kaldırın.' }
  } else if (o.variantId) {
    // Ürünün seçenekleri kaldırılmış ama sepette eski seçenek duruyor
    return { ...satir, sorun: 'Bu seçenek artık mevcut değil, lütfen kaldırın.' }
  }

  const fiyat = v ? v.price : p.price
  if (!(Number(fiyat) > 0)) return { ...satir, v, sorun: 'Bu ürün artık satışta değil.' }

  return { ...satir, v, fiyat }
}

// Sorunu olmayan satır toplama katılır
export const uygun = (s) => !!s.p && !s.sorun && s.fiyat !== null
