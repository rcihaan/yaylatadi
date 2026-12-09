import { useCallback, useEffect, useMemo, useState } from 'react'
import { CartContext, MAKS_ADET } from './cartContext'

const ANAHTAR = 'yaylatadi-sepet-v1'
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Tarayıcıdan okunan veri güvenilmez: biçimi doğrula
function oku() {
  try {
    const ham = JSON.parse(localStorage.getItem(ANAHTAR) || '[]')
    if (!Array.isArray(ham)) return []
    return ham
      .filter((o) => o && typeof o.id === 'string' && UUID.test(o.id) && Number.isInteger(o.qty) && o.qty >= 1)
      .map((o) => ({ id: o.id.toLowerCase(), qty: Math.min(o.qty, MAKS_ADET) }))
      .slice(0, 50)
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

  const ekle = useCallback((id, adet = 1) => {
    setItems((onceki) => {
      const mevcut = onceki.find((o) => o.id === id)
      if (mevcut) {
        return onceki.map((o) => (o.id === id ? { ...o, qty: Math.min(MAKS_ADET, o.qty + adet) } : o))
      }
      if (onceki.length >= 50) return onceki
      return [...onceki, { id, qty: Math.min(MAKS_ADET, Math.max(1, adet)) }]
    })
  }, [])

  const adetAyarla = useCallback((id, adet) => {
    const temiz = Math.min(MAKS_ADET, Math.max(1, adet))
    setItems((onceki) => onceki.map((o) => (o.id === id ? { ...o, qty: temiz } : o)))
  }, [])

  const cikar = useCallback((id) => {
    setItems((onceki) => onceki.filter((o) => o.id !== id))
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
