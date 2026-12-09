import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from './ProductCard'
import { useProducts } from '../hooks/useProducts'
import { useSiteSettings } from '../hooks/useSiteSettings'
import './PopularProducts.css'

const VARSAYILAN_BASLIK = 'Çok Tercih Edilen Ürünler'
const BEKLEME_MS = 3500

function PopularProducts() {
  const ayar = useSiteSettings()
  const { urunler, yukleniyor } = useProducts({ sadecePopuler: true, limit: 12 })

  const yol = useRef(null)
  const [tasma, setTasma] = useState(false)
  const [bekle, setBekle] = useState(false)
  const [azalt] = useState(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )

  const adet = urunler.length

  // Kartlar ekrana sığmıyorsa hareket ve oklar devreye girer
  useEffect(() => {
    const el = yol.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const olc = () => setTasma(el.scrollWidth > el.clientWidth + 4)
    const gozlem = new ResizeObserver(olc)
    gozlem.observe(el)
    return () => gozlem.disconnect()
  }, [adet])

  const adimBoyu = () => {
    const el = yol.current
    const kartlar = el ? el.querySelectorAll('.populer-oge') : []
    if (kartlar.length < 2) return el ? el.clientWidth : 0
    return kartlar[1].offsetLeft - kartlar[0].offsetLeft
  }

  const ilerle = (yon) => {
    const el = yol.current
    if (!el) return
    const adim = adimBoyu()
    const sonda = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4

    if (yon > 0 && sonda) {
      el.scrollTo({ left: 0, behavior: 'auto' })
    } else if (yon < 0 && el.scrollLeft <= 4) {
      el.scrollTo({ left: el.scrollWidth, behavior: 'auto' })
    } else {
      el.scrollBy({ left: yon * adim, behavior: 'smooth' })
    }
  }

  // Kendiliğinden ilerleme: üstüne gelince ya da dokununca bekler
  useEffect(() => {
    if (!tasma || bekle || azalt) return
    const z = setInterval(() => {
      if (document.hidden) return
      ilerle(1)
    }, BEKLEME_MS)
    return () => clearInterval(z)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasma, bekle, azalt, adet])

  if (yukleniyor || adet === 0) return null

  const baslik = (ayar.popular_title || '').trim() || VARSAYILAN_BASLIK
  const metin = (ayar.popular_text || '').trim()

  return (
    <section className="bolum populer">
      <div className="bolum-baslik">
        <div>
          <h2>{baslik}</h2>
          {metin && <p className="populer-metin">{metin}</p>}
        </div>
        <Link to="/urunler">Tümünü gör →</Link>
      </div>

      <div
        className="populer-sarmal"
        onMouseEnter={() => setBekle(true)}
        onMouseLeave={() => setBekle(false)}
        onFocus={() => setBekle(true)}
        onBlur={() => setBekle(false)}
        onTouchStart={() => setBekle(true)}
        onTouchEnd={() => setBekle(false)}
      >
        <div className="populer-yol" ref={yol}>
          {urunler.map((u) => (
            <div className="populer-oge" key={u.id}>
              <ProductCard urun={u} />
            </div>
          ))}
        </div>

        {tasma && (
          <>
            <button
              type="button"
              className="populer-ok sol"
              onClick={() => ilerle(-1)}
              aria-label="Önceki ürünler"
            >
              ‹
            </button>
            <button
              type="button"
              className="populer-ok sag"
              onClick={() => ilerle(1)}
              aria-label="Sonraki ürünler"
            >
              ›
            </button>
          </>
        )}
      </div>
    </section>
  )
}

export default PopularProducts
