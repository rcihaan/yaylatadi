import { Link } from 'react-router-dom'
import { useSiteSettings } from '../hooks/useSiteSettings'
import './Hero.css'

function Hero() {
  const ayar = useSiteSettings()
  const ozelGorsel = !!ayar.hero_image_url

  return (
    <section className="hero">
      <div className="hero-ic">
        <div className="hero-yazi">
          <h1>{ayar.hero_title}</h1>
          <p>{ayar.hero_text}</p>
          <div className="hero-butonlar">
            <Link to="/urunler" className="btn btn-ana">Ürünleri Gör</Link>
            <Link to="/kategoriler" className="btn btn-ikinci">Kategoriler</Link>
          </div>
        </div>
        <img
          className={`hero-logo ${ozelGorsel ? 'hero-ozel' : ''}`}
          src={ayar.hero_image_url || '/logo.png'}
          alt={ayar.hero_title}
        />
      </div>
    </section>
  )
}

export default Hero
