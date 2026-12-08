import { useEffect } from 'react'

export function useSayfaBasligi(baslik, aciklama) {
  useEffect(() => {
    const eskiBaslik = document.title
    document.title = baslik

    const meta = document.querySelector('meta[name="description"]')
    const eskiAciklama = meta?.getAttribute('content')
    if (meta && aciklama) meta.setAttribute('content', aciklama)

    return () => {
      document.title = eskiBaslik
      if (meta && eskiAciklama != null) meta.setAttribute('content', eskiAciklama)
    }
  }, [baslik, aciklama])
}
