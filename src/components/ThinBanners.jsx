import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useBanners } from '../hooks/useBanners'
import { baglantiTuru } from '../utils/baglanti'
import './ThinBanners.css'

const BEKLEME_MS = 4000 // iki ilerleme arasındaki süre
const GECIS_MS = 800 // kayma süresi

function Kart({ banner, sira, genislik }) {
  const tur = baglantiTuru(banner.link_url)

  const icerik = (
    <>
      {banner.image_url && <img className="ince-gorsel" src={banner.image_url} alt="" loading="lazy" />}
      <div className="ince-yazi">
        <h3>{banner.title}</h3>
        {banner.subtitle && <p>{banner.subtitle}</p>}
      </div>
      {tur && <span className="ince-ok" aria-hidden="true">→</span>}
    </>
  )

  const sinif = `ince-kart ${banner.image_url ? 'gorselli' : sira % 2 === 0 ? 'zemin-a' : 'zemin-b'}`
  const stil = genislik ? { width: `${genislik}px`, flexBasis: `${genislik}px` } : undefined

  if (tur === 'ic') return <Link to={banner.link_url} className={sinif} style={stil}>{icerik}</Link>
  if (tur === 'dis') {
    return (
      <a href={banner.link_url} className={sinif} style={stil} target="_blank" rel="noreferrer">
        {icerik}
      </a>
    )
  }
  return <div className={sinif} style={stil}>{icerik}</div>
}

function Kayan({ bannerlar }) {
  const pencere = useRef(null)
  const yol = useRef(null)
  const dokunBaslangic = useRef(null)

  const [pos, setPos] = useState(0)
  const [anim, setAnim] = useState(true)
  const [olcu, setOlcu] = useState(null) // { gen, adim, gorunen }
  const [bekle, setBekle] = useState(false)
  const [azalt] = useState(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )

  const adet = bannerlar.length
  const hareketli = adet >= 2 && !azalt

  // Bir grup, ekranda görünenden fazla banner içermeli ki sağda boşluk kalmasın
  const gorunen = olcu ? olcu.gorunen : 2
  const tekrar = Math.ceil((gorunen + 2) / adet)
  const m = adet * tekrar
  const grup = Array.from({ length: tekrar }).flatMap(() => bannerlar)

  // Banner genişliğini ve adım boyunu ölç (masaüstünde 2, telefonda 1 banner görünür)
  useEffect(() => {
    const kap = pencere.current
    const el = yol.current
    if (!hareketli || !kap || !el || typeof ResizeObserver === 'undefined') return
    const gozlem = new ResizeObserver(() => {
      const w = kap.clientWidth
      if (w <= 0) return
      const aralik = parseFloat(getComputedStyle(el).columnGap) || 0
      const g = w < 640 ? 1 : 2
      const gen = (w - (g - 1) * aralik) / g
      setOlcu({ gen, adim: gen + aralik, gorunen: g })
    })
    gozlem.observe(kap)
    return () => gozlem.disconnect()
  }, [hareketli])

  // Kendiliğinden ilerleme: üstüne gelince ya da dokununca bekler
  useEffect(() => {
    if (!hareketli || !olcu || bekle) return
    const z = setInterval(() => {
      if (!document.hidden) setPos((p) => p + 1)
    }, BEKLEME_MS)
    return () => clearInterval(z)
  }, [hareketli, olcu, bekle])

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
    if (yon < 0 && pos < 1) {
      // Başın gerisine giderken önce görünmez şekilde ikinci kopyaya geç
      setAnim(false)
      setPos(pos + m)
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setAnim(true)
          setPos((p) => p - 1)
        })
      )
      return
    }
    setPos((p) => p + yon)
  }

  // Tek banner ya da hareketi azaltma tercihi: sabit / elle kaydırılan liste
  if (!hareketli) {
    return (
      <div className={`ince-basit ${adet === 1 ? 'tek' : ''}`}>
        {bannerlar.map((b, i) => (
          <Kart key={b.id} banner={b} sira={i} />
        ))}
      </div>
    )
  }

  return (
    <div className="ince-sarmal">
      <div
        className="ince-pencere"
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
          className="ince-yol"
          ref={yol}
          style={{
            visibility: olcu ? 'visible' : 'hidden',
            transform: `translateX(${-pos * (olcu ? olcu.adim : 0)}px)`,
            transition: anim ? `transform ${GECIS_MS}ms ease` : 'none',
          }}
        >
          {[...grup, ...grup].map((b, i) => {
            const kopya = i >= m
            return (
              <div
                className="ince-oge"
                key={`${b.id}-${i}`}
                aria-hidden={kopya ? 'true' : undefined}
                ref={
                  kopya
                    ? (el) => {
                        if (el) el.inert = true // kopyadaki bağlantılara klavye ile gidilmesin
                      }
                    : undefined
                }
              >
                <Kart banner={b} sira={i % adet} genislik={olcu ? olcu.gen : undefined} />
              </div>
            )
          })}
        </div>
      </div>

      <button type="button" className="ince-nav sol" onClick={() => git(-1)} aria-label="Önceki banner">
        ‹
      </button>
      <button type="button" className="ince-nav sag" onClick={() => git(1)} aria-label="Sonraki banner">
        ›
      </button>
    </div>
  )
}

function ThinBanners() {
  const { bannerlar } = useBanners('duo')

  if (bannerlar.length === 0) return null

  return (
    <section className="bolum ince">
      {/* Banner listesi değişince (ekleme, çıkarma, sıra) bileşen sıfırdan kurulur */}
      <Kayan key={bannerlar.map((b) => b.id).join(',')} bannerlar={bannerlar} />
    </section>
  )
}

export default ThinBanners
