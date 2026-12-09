import { Link } from 'react-router-dom'
import { useSiteSettings } from '../hooks/useSiteSettings'
import './Footer.css'

function Footer() {
  const ayar = useSiteSettings()

  return (
    <footer className="footer">
      <div className="footer-ic">
        <div className="footer-marka">
          <img src="/logo.png" alt="YAYLATADI logosu" />
          <div>
            <strong>YaylaTadı</strong>
            <p>{ayar.footer_text}</p>
          </div>
        </div>

        <nav className="footer-menu">
                    <Link to="/">Ana Sayfa</Link>
          <Link to="/urunler">Ürünler</Link>
          <Link to="/kategoriler">Kategoriler</Link>
          <Link to="/hakkimizda">Hakkımızda</Link>
          <Link to="/iletisim">İletişim</Link>
                    <Link to="/aydinlatma">Aydınlatma Metni</Link>
                              <Link to="/mesafeli-satis">Mesafeli Satış Sözleşmesi</Link>
          <Link to="/on-bilgilendirme">Ön Bilgilendirme</Link>
          <Link to="/iade-teslimat">İade ve Teslimat</Link>
        </nav>
      </div>

      <p className="footer-telif">
        © {new Date().getFullYear()} YaylaTadı. Tüm hakları saklıdır.
      </p>
    </footer>
  )
}

export default Footer
