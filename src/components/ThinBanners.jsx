import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useBanners } from '../hooks/useBanners'
import { baglantiTuru } from '../utils/baglanti'
import './ThinBanners.css'

function Kart({ banner, sira }) {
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

  if (tur === 'ic') return <Link to={banner.link_url} className={sinif}>{icerik}</Link>
  if (tur === 'dis') {
    return (
      <a href={banner.link_url} className={sinif} target="_blank" rel="noreferrer">
        {icerik}
      </a>
    )
  }
  return <div className={sinif}>{icerik}</div>
}

function Grup({ liste, kopya }) {
  return (
    <div
      className="ince-grup"
      aria-hidden={kopya ? 'true' : undefined}
      ref={
        kopya
          ? (el) => {
              if (el) el.inert = true // kopyadaki bağlantılara klavye ile gidilmesin
            }
          : undefined
      }
    >
      {liste.map((b, i) => (
        <Kart key={`${b.id}-${i}`} banner={b} sira={i} />
      ))}
    </div>
  )
}

function ThinBanners() {
  const { bannerlar } = useBanners('duo')
  const [durdu, setDurdu] = useState(false)

  if (bannerlar.length === 0) return null

  // Bir grup, ekran genişliğinden geniş olacak kadar banner içermeli
  const tekrar = Math.ceil(3 / bannerlar.length)
  const liste = Array.from({ length: tekrar }).flatMap(() => bannerlar)
  const sure = liste.length * 9

  return (
    <section className={`bolum ince ${durdu ? 'durdu' : ''}`}>
      <div className="ince-yol">
        <div className="ince-iz" style={{ '--sure': `${sure}s` }}>
          <Grup liste={liste} />
          <Grup liste={liste} kopya />
        </div>
      </div>

      <div className="ince-alt">
        <button
          type="button"
          className="ince-durdur"
          onClick={() => setDurdu((d) => !d)}
          aria-pressed={durdu}
        >
          {durdu ? 'Oynat' : 'Durdur'}
        </button>
      </div>
    </section>
  )
}

export default ThinBanners
