import { Link } from 'react-router-dom'
import './Footer.css'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-ic">
        <div className="footer-marka">
          <img src="/logo.png" alt="YAYLATADI" />
          <div>
            <strong>YAYLATADI</strong>
            <p>Ürünlerimizi keşfedin.</p>
          </div>
        </div>

        <nav className="footer-menu">
          <Link to="/">Ana Sayfa</Link>
          <Link to="/kategoriler">Kategoriler</Link>
          <Link to="/urunler">Ürünler</Link>
        </nav>
      </div>

      <p className="footer-telif">
        © {new Date().getFullYear()} YAYLATADI. Tüm hakları saklıdır.
      </p>
    </footer>
  )
}

export default Footer
