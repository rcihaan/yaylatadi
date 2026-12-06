import { Link } from 'react-router-dom'
import './Hero.css'

function Hero() {
  return (
    <section className="hero">
      <div className="hero-ic">
        <div className="hero-yazi">
          <h1>YAYLATADI</h1>
          <p>Ürünlerimizi keşfedin. Kategorilere göz atın, beğendiğiniz ürünün detayına ulaşın.</p>
          <div className="hero-butonlar">
            <Link to="/urunler" className="btn btn-ana">Ürünleri Gör</Link>
            <Link to="/kategoriler" className="btn btn-ikinci">Kategoriler</Link>
          </div>
        </div>
        <img className="hero-logo" src="/logo.png" alt="YAYLATADI" />
      </div>
    </section>
  )
}

export default Hero
