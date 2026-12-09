import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import './Header.css'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { useCart } from '../hooks/useCart'

function Header() {
  const [menuAcik, setMenuAcik] = useState(false)

  const menuKapat = () => setMenuAcik(false)
    const ayar = useSiteSettings()
  const { toplamAdet } = useCart()

  return (
    <header className="header">
      <div className="header-ic">
        <Link to="/" className="header-logo" onClick={menuKapat}>
          <img src="/logo.png" alt="YAYLATADI logosu" />
          <span>YaylaTadı</span>
        </Link>

        <div className="header-sag">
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

          <button
            className="menu-dugme"
            onClick={() => setMenuAcik(!menuAcik)}
            aria-label="Menüyü aç/kapat"
            aria-expanded={menuAcik}
          >
            {menuAcik ? '✕' : '☰'}
          </button>
        </div>

        <nav className={`header-menu ${menuAcik ? 'acik' : ''}`}>
                   <NavLink to="/" end onClick={menuKapat}>Ana Sayfa</NavLink>
          <NavLink to="/urunler" onClick={menuKapat}>Ürünler</NavLink>
          <NavLink to="/hakkimizda" onClick={menuKapat}>Hakkımızda</NavLink>
          <NavLink to="/iletisim" onClick={menuKapat}>İletişim</NavLink>
                    {ayar.shop_enabled && (
            <NavLink to="/sepet" className="header-sepet-menu" onClick={menuKapat}>
              Sepet{toplamAdet > 0 && ` (${toplamAdet})`}
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  )
}

export default Header
