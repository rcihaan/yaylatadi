import { useCallback, useEffect, useMemo, useState } from 'react'
import { CartContext, MAKS_ADET } from './cartContext'

const ANAHTAR = 'yaylatadi-sepet-v1'
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Satır anahtarı ürün + seçenektir: aynı ürünün farklı seçenekleri ayrı satırdır
const ayniSatir = (o, id, variantId) => o.id === id && (o.variantId ?? null) === (variantId ?? null)

// Tarayıcıdan okunan veri güvenilmez: biçimi doğrula.
// Eski kayıtlarda variantId yoktur, onlar seçeneksiz satır olarak okunur.
function oku() {
  try {
    const ham = JSON.parse(localStorage.getItem(ANAHTAR) || '[]')
    if (!Array.isArray(ham)) return []
    const sonuc = []
    for (const o of ham) {
      if (!o || typeof o.id !== 'string' || !UUID.test(o.id) || !Number.isInteger(o.qty) || o.qty < 1) continue
      const varyantVar = o.variantId !== undefined && o.variantId !== null
      if (varyantVar && (typeof o.variantId !== 'string' || !UUID.test(o.variantId))) continue
      const id = o.id.toLowerCase()
      const variantId = varyantVar ? o.variantId.toLowerCase() : null
      // Aynı satır iki kez yazılmışsa birleştir
      const mevcut = sonuc.find((x) => ayniSatir(x, id, variantId))
      if (mevcut) mevcut.qty = Math.min(MAKS_ADET, mevcut.qty + o.qty)
      else sonuc.push({ id, variantId, qty: Math.min(o.qty, MAKS_ADET) })
    }
    return sonuc.slice(0, 50)
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(oku)
  const [cekmeceAcik, setCekmeceAcik] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(ANAHTAR, JSON.stringify(items))
    } catch {
      // depolama kapalıysa sepet yalnızca sayfa açıkken çalışır
    }
  }, [items])

  // Başka sekmede sepet değişirse burada da güncelle
  useEffect(() => {
    const dinle = (e) => {
      if (e.key === ANAHTAR) setItems(oku())
    }
    window.addEventListener('storage', dinle)
    return () => window.removeEventListener('storage', dinle)
  }, [])

  const ekle = useCallback((id, adet = 1, variantId = null) => {
    setItems((onceki) => {
      const mevcut = onceki.find((o) => ayniSatir(o, id, variantId))
      if (mevcut) {
        return onceki.map((o) =>
          ayniSatir(o, id, variantId) ? { ...o, qty: Math.min(MAKS_ADET, o.qty + adet) } : o
        )
      }
      if (onceki.length >= 50) return onceki
      return [...onceki, { id, variantId: variantId ?? null, qty: Math.min(MAKS_ADET, Math.max(1, adet)) }]
    })
  }, [])

  const adetAyarla = useCallback((id, adet, variantId = null) => {
    const temiz = Math.min(MAKS_ADET, Math.max(1, adet))
    setItems((onceki) => onceki.map((o) => (ayniSatir(o, id, variantId) ? { ...o, qty: temiz } : o)))
  }, [])

  const cikar = useCallback((id, variantId = null) => {
    setItems((onceki) => onceki.filter((o) => !ayniSatir(o, id, variantId)))
  }, [])

  const temizle = useCallback(() => setItems([]), [])

  const cekmeceAc = useCallback(() => setCekmeceAcik(true), [])
  const cekmeceKapat = useCallback(() => setCekmeceAcik(false), [])

  const deger = useMemo(
    () => ({
      items,
      toplamAdet: items.reduce((t, o) => t + o.qty, 0),
      ekle,
      adetAyarla,
      cikar,
      temizle,
      cekmeceAcik,
      cekmeceAc,
      cekmeceKapat,
    }),
    [items, ekle, adetAyarla, cikar, temizle, cekmeceAcik, cekmeceAc, cekmeceKapat]
  )

  return <CartContext.Provider value={deger}>{children}</CartContext.Provider>
}
