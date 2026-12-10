import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from './ProductCard'
import { useProducts } from '../hooks/useProducts'
import { useSiteSettings } from '../hooks/useSiteSettings'
import './PopularProducts.css'

const VARSAYILAN_BASLIK = 'Çok Tercih Edilen Ürünler'
const BEKLEME_MS = 3500 // iki ilerleme arasındaki süre
const GECIS_MS = 700 // kayma süresi
const ADIM = 2 // her seferinde ilerleyen kart sayısı

export function Kayan({ urunler, yeni = false }) {
  const pencere = useRef(null)
  const yol = useRef(null)
  const dokunBaslangic = useRef(null)

  const [pos, setPos] = useState(0)
  const [anim, setAnim] = useState(true)
  const [olcu, setOlcu] = useState({ adim: 0, gorunen: 6 })
  const [bekle, setBekle] = useState(false)
  const [azalt] = useState(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )

  const adet = urunler.length
  const hareketli = adet >= 2 && !azalt

  // Bir grup, ekranda görünen karttan fazla karta sahip olmalı ki sağda boşluk kalmasın
  const tekrar = Math.ceil((olcu.gorunen + 4) / adet)
  const m = adet * tekrar
  const grup = Array.from({ length: tekrar }).flatMap(() => urunler)

  // Kart adımını ve ekranda kaç kart göründüğünü ölç
  useEffect(() => {
    const kap = pencere.current
    const el = yol.current
    if (!hareketli || !kap || !el || typeof ResizeObserver === 'undefined') return
    const gozlem = new ResizeObserver(() => {
      const kartlar = el.querySelectorAll('.populer-oge')
      if (kartlar.length < 2) return
      const adim = kartlar[1].offsetLeft - kartlar[0].offsetLeft
      if (adim <= 0) return
      setOlcu({ adim, gorunen: Math.ceil(kap.clientWidth / adim) + 1 })
    })
    gozlem.observe(kap)
    return () => gozlem.disconnect()
  }, [hareketli])

  // Kendiliğinden ilerleme: üstüne gelince ya da dokununca bekler
  useEffect(() => {
    if (!hareketli || bekle) return
    const z = setInterval(() => {
      if (!document.hidden) setPos((p) => p + ADIM)
    }, BEKLEME_MS)
    return () => clearInterval(z)
  }, [hareketli, bekle])

  // İkinci kopyaya geçince, görünmez şekilde başa atla (döngü kesintisiz görünür)
  useEffect(() => {
    if (!hareketli || pos < m) return
    const z = setTimeout(() => {
      setAnim(false)
      setPos((p) => p - m)
      requestAnimationFrame(() => requestAnimationFrame(() => setAnim(true)))
    }, GECIS_MS + 60)
    return () => clearTimeout(z)
  }, [pos, m, hareketli])

  const git = (yon) => {
    if (yon < 0 && pos < ADIM) {
      // Başın gerisine giderken önce görünmez şekilde ikinci kopyaya geç
      setAnim(false)
      setPos(pos + m)
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setAnim(true)
          setPos((p) => p - ADIM)
        })
      )
      return
    }
    setPos((p) => p + yon * ADIM)
  }

  if (!hareketli) {
    return (
      <div className="populer-basit">
        {urunler.map((u) => (
          <div className="populer-oge" key={u.id}>
            <ProductCard urun={u} yeni={yeni} />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="populer-sarmal">
      <div
        className="populer-pencere"
        ref={pencere}
        onMouseEnter={() => setBekle(true)}
        onMouseLeave={() => setBekle(false)}
        onFocus={() => setBekle(true)}
        onBlur={() => setBekle(false)}
        onTouchStart={(e) => {
          dokunBaslangic.current = e.touches[0].clientX
          setBekle(true)
        }}
        onTouchEnd={(e) => {
          const x0 = dokunBaslangic.current
          dokunBaslangic.current = null
          setBekle(false)
          if (x0 == null) return
          const dx = e.changedTouches[0].clientX - x0
          if (Math.abs(dx) > 40) git(dx < 0 ? 1 : -1)
        }}
      >
        <div
          className="populer-yol"
          ref={yol}
          style={{
            transform: `translateX(${-pos * olcu.adim}px)`,
            transition: anim ? `transform ${GECIS_MS}ms ease` : 'none',
          }}
        >
          {[...grup, ...grup].map((u, i) => {
            const kopya = i >= m
            return (
              <div
                className="populer-oge"
                key={`${u.id}-${i}`}
                aria-hidden={kopya ? 'true' : undefined}
                ref={
                  kopya
                    ? (el) => {
                        if (el) el.inert = true // kopyadaki bağlantılara klavye ile gidilmesin
                      }
                    : undefined
                }
              >
                <ProductCard urun={u} yeni={yeni} />
              </div>
            )
          })}
        </div>
      </div>

      <button type="button" className="populer-ok sol" onClick={() => git(-1)} aria-label="Önceki ürünler">
        ‹
      </button>
      <button type="button" className="populer-ok sag" onClick={() => git(1)} aria-label="Sonraki ürünler">
        ›
      </button>
    </div>
  )
}

function PopularProducts() {
  const ayar = useSiteSettings()
  const { urunler, yukleniyor } = useProducts({ sadecePopuler: true, limit: 12 })

  if (yukleniyor || urunler.length === 0) return null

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

      {/* Ürün listesi değişince (ekleme, çıkarma, sıra) bileşen sıfırdan kurulur */}
      <Kayan key={urunler.map((u) => u.id).join(',')} urunler={urunler} />
    </section>
  )
}

export default PopularProducts
