import { Link } from 'react-router-dom'
import { useSiteSettings } from '../hooks/useSiteSettings'
import './Hero.css'

function Hero() {
  const ayar = useSiteSettings()

  return (
    <section className="hero">
      <div className="hero-ic">
        <div className="hero-yazi">
          <span className="hero-ust">Doğal ürünler kataloğu</span>
          <h1>Doğadan Gelen, Gelenekten İlham Alan Lezzetler.</h1>
          <p>
            YaylaTadı, doğanın sunduğu değerleri geleneksel üretim anlayışıyla buluşturur.
            Fermente sirkelerden doğal ürünlere uzanan seçkimizi keşfedin.
          </p>
          <div className="hero-butonlar">
            <Link to="/urunler" className="btn btn-ana">Ürünlerimizi Keşfedin</Link>
            <Link to="/#marka" className="btn btn-ikinci">Bizi Tanıyın</Link>
          </div>
        </div>

                <div className={`hero-gorsel ${ayar.hero_image_url ? '' : 'logo-modu'}`}>
          {ayar.hero_image_url ? (
            <img src={ayar.hero_image_url} alt="YaylaTadı doğal ürünler" />
          ) : (
              <img className="hero-logo" src="/logo-seffaf.png" alt="YaylaTadı logosu" />
          )}
        </div>
      </div>
    </section>
  )
}

export default Hero
