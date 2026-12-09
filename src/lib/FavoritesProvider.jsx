import { useCallback, useEffect, useMemo, useState } from 'react'
import { FavoritesContext, MAKS_FAVORI } from './favoritesContext'

const ANAHTAR = 'yaylatadi-favoriler-v1'
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Tarayıcıdan okunan veri güvenilmez: biçimi doğrula
function oku() {
  try {
    const ham = JSON.parse(localStorage.getItem(ANAHTAR) || '[]')
    if (!Array.isArray(ham)) return []

    const sonuc = []
    for (const id of ham) {
      if (typeof id !== 'string' || !UUID.test(id)) continue
      const temiz = id.toLowerCase()
      if (!sonuc.includes(temiz)) sonuc.push(temiz)
    }
    return sonuc.slice(0, MAKS_FAVORI)
  } catch {
    return []
  }
}

export function FavoritesProvider({ children }) {
  const [ids, setIds] = useState(oku)

  useEffect(() => {
    try {
      localStorage.setItem(ANAHTAR, JSON.stringify(ids))
    } catch {
      // depolama kapalıysa favoriler yalnızca sayfa açıkken çalışır
    }
  }, [ids])

  // Başka sekmede favori değişirse burada da güncelle
  useEffect(() => {
    const dinle = (e) => {
      if (e.key === ANAHTAR) setIds(oku())
    }
    window.addEventListener('storage', dinle)
    return () => window.removeEventListener('storage', dinle)
  }, [])

  const degistir = useCallback((id) => {
    setIds((onceki) =>
      onceki.includes(id) ? onceki.filter((x) => x !== id) : [id, ...onceki].slice(0, MAKS_FAVORI)
    )
  }, [])

  const cikar = useCallback((id) => {
    setIds((onceki) => onceki.filter((x) => x !== id))
  }, [])

  const deger = useMemo(() => {
    const kume = new Set(ids)
    return { ids, adet: ids.length, icinde: (id) => kume.has(id), degistir, cikar }
  }, [ids, degistir, cikar])

  return <FavoritesContext.Provider value={deger}>{children}</FavoritesContext.Provider>
}
