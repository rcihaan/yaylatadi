import { Link } from 'react-router-dom'
import { useBanners } from '../hooks/useBanners'
import { baglantiTuru } from '../utils/baglanti'
import './DuoBanners.css'

function Kart({ banner, sira }) {
  const tur = baglantiTuru(banner.link_url)

  const icerik = (
    <>
      {banner.image_url && <img className="duo-gorsel" src={banner.image_url} alt="" loading="lazy" />}
      <div className="duo-yazi">
        <h3>{banner.title}</h3>
        {banner.subtitle && <p>{banner.subtitle}</p>}
        {tur && <span className="duo-dugme">{banner.button_text || 'Keşfet'} →</span>}
      </div>
    </>
  )

  const sinif = `duo-kart ${banner.image_url ? 'gorselli' : sira === 0 ? 'zemin-a' : 'zemin-b'}`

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

function DuoBanners() {
  const { bannerlar } = useBanners('duo')
  const liste = bannerlar.slice(0, 2)
  if (liste.length === 0) return null

  return (
    <section className="bolum">
      <div className={`duo ${liste.length === 1 ? 'tek' : ''}`}>
        {liste.map((b, i) => (
          <Kart key={b.id} banner={b} sira={i} />
        ))}
      </div>
    </section>
  )
}

export default DuoBanners
