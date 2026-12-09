import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { useCart } from '../hooks/useCart'
import './Header.css'
import { useFavorites } from '../hooks/useFavorites'
import Kalp from './Kalp'

function Header() {
  const [menuAcik, setMenuAcik] = useState(false)
  const menuKapat = () => setMenuAcik(false)
  const ayar = useSiteSettings()
  const { toplamAdet } = useCart()
    const { adet: favoriAdet } = useFavorites()

  return (
    <header className="header">
      <div className="header-ic">
        <div className="header-sol">
          <button
            className="menu-dugme"
            onClick={() => setMenuAcik(!menuAcik)}
            aria-label="Menüyü aç/kapat"
            aria-expanded={menuAcik}
          >
            {menuAcik ? '✕' : '☰'}
          </button>

          <nav className={`header-menu ${menuAcik ? 'acik' : ''}`} aria-label="Ana menü">
            <NavLink to="/" end onClick={menuKapat}>Ana Sayfa</NavLink>
            <NavLink to="/urunler" onClick={menuKapat}>Ürünler</NavLink>
            <NavLink to="/hakkimizda" onClick={menuKapat}>Hakkımızda</NavLink>
            <NavLink to="/iletisim" onClick={menuKapat}>İletişim</NavLink>
          </nav>
        </div>

        <Link to="/" className="header-logo" onClick={menuKapat} aria-label="YaylaTadı ana sayfa">
          <picture>
            <source media="(max-width: 700px)" srcSet="/logo-simge.png" />
            <img src="/logo-seffaf.png" alt="YaylaTadı" decoding="async" />
          </picture>
        </Link>

        <div className="header-sag">
                    <NavLink
            to="/favoriler"
            className="header-sepet"
            onClick={menuKapat}
            aria-label={`Favoriler, ${favoriAdet} ürün`}
          >
            <Kalp boyut={22} />
            {favoriAdet > 0 && <span className="sepet-rozet">{favoriAdet}</span>}
          </NavLink>
          {ayar.shop_enabled && (
            <NavLink
              to="/sepet"
              className="header-sepet"
              onClick={menuKapat}
              aria-label={`Sepet, ${toplamAdet} ürün`}
            >
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                  d="M6 8h12l-1 12H7L6 8Zm3 0V6a3 3 0 0 1 6 0v2"
                />
              </svg>
              {toplamAdet > 0 && <span className="sepet-rozet">{toplamAdet}</span>}
            </NavLink>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
