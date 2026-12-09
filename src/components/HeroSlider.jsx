import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useBanners } from '../hooks/useBanners'
import { baglantiTuru } from '../utils/baglanti'
import Hero from './Hero'
import './HeroSlider.css'

function Dugme({ banner }) {
  const tur = baglantiTuru(banner.link_url)
  if (!tur) return null

  const yazi = banner.button_text || 'Keşfet'
  if (tur === 'ic') {
    return <Link to={banner.link_url} className="btn btn-ana">{yazi}</Link>
  }
  return (
    <a href={banner.link_url} className="btn btn-ana" target="_blank" rel="noreferrer">
      {yazi}
    </a>
  )
}

function HeroSlider() {
  const { bannerlar, yukleniyor } = useBanners('hero')
  const yol = useRef(null)
  const [aktif, setAktif] = useState(0)
  const [bekle, setBekle] = useState(false)
  const [durdu, setDurdu] = useState(false)
  const [azalt] = useState(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )

  const n = bannerlar.length

  // Kendiliğinden geçiş: üstüne gelince, dokununca ya da durdurulunca bekler
  useEffect(() => {
    if (n < 2 || bekle || durdu || azalt) return
    const z = setInterval(() => {
      const el = yol.current
      if (!el || document.hidden || el.clientWidth === 0) return
      const simdiki = Math.round(el.scrollLeft / el.clientWidth)
      const sonraki = (simdiki + 1) % n
      el.scrollTo({
        left: sonraki * el.clientWidth,
        behavior: sonraki === 0 ? 'auto' : 'smooth',
      })
    }, 5500)
    return () => clearInterval(z)
  }, [n, bekle, durdu, azalt])

  if (yukleniyor) return <div className="slider-iskelet" aria-hidden="true" />
  if (n === 0) return <Hero />

  const kaydirildi = () => {
    const el = yol.current
    if (el && el.clientWidth > 0) setAktif(Math.round(el.scrollLeft / el.clientWidth))
  }

  const git = (i) => {
    const el = yol.current
    if (!el) return
    const hedef = (i + n) % n
    el.scrollTo({ left: hedef * el.clientWidth, behavior: 'smooth' })
  }

  return (
    <section
      className="slider"
      aria-roledescription="carousel"
      aria-label="Kampanyalar"
      onMouseEnter={() => setBekle(true)}
      onMouseLeave={() => setBekle(false)}
      onFocus={() => setBekle(true)}
      onBlur={() => setBekle(false)}
      onTouchStart={() => setBekle(true)}
      onTouchEnd={() => setBekle(false)}
    >
      <h1 className="sr-only">YaylaTadı doğal ürünler kataloğu</h1>

      <div className="slider-yol" ref={yol} onScroll={kaydirildi}>
        {bannerlar.map((b, i) => (
          <article
            key={b.id}
            className={`slayt ${b.image_url ? 'gorselli' : ''} ${i === aktif ? 'aktif' : ''}`}
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${n}`}
          >
            {b.image_url && (
              <picture>
                {b.mobile_image_url && (
                  <source media="(max-width: 700px)" srcSet={b.mobile_image_url} />
                )}
                <img src={b.image_url} alt="" loading={i === 0 ? 'eager' : 'lazy'} />
              </picture>
            )}

            <div className="slayt-yazi">
              <h2>{b.title}</h2>
              {b.subtitle && <p>{b.subtitle}</p>}
              <Dugme banner={b} />
            </div>
          </article>
        ))}
      </div>

      {n > 1 && (
        <>
          <button
            type="button"
            className="slider-ok sol"
            onClick={() => git(aktif - 1)}
            aria-label="Önceki"
          >
            ‹
          </button>
          <button
            type="button"
            className="slider-ok sag"
            onClick={() => git(aktif + 1)}
            aria-label="Sonraki"
          >
            ›
          </button>

          <div className="slider-nokta">
            {bannerlar.map((b, i) => (
              <button
                key={b.id}
                type="button"
                className={i === aktif ? 'secili' : ''}
                onClick={() => git(i)}
                aria-label={`${i + 1}. banner`}
              />
            ))}
          </div>

          {!azalt && (
            <button
              type="button"
              className="slider-durdur"
              onClick={() => setDurdu((d) => !d)}
              aria-pressed={durdu}
              aria-label={durdu ? 'Otomatik geçişi başlat' : 'Otomatik geçişi durdur'}
            >
              {durdu ? '▶' : '❚❚'}
            </button>
          )}
        </>
      )}
    </section>
  )
}

export default HeroSlider
