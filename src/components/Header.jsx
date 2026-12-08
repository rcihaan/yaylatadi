import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import './Header.css'

function Header() {
  const [menuAcik, setMenuAcik] = useState(false)

  const menuKapat = () => setMenuAcik(false)

  return (
    <header className="header">
      <div className="header-ic">
        <Link to="/" className="header-logo" onClick={menuKapat}>
          <img src="/logo.png" alt="YAYLATADI logosu" />
          <span>YaylaTadı</span>
        </Link>

        <div className="header-sag">
          <NavLink to="/urunler" className="header-hizli" onClick={menuKapat}>
            Ürünler
          </NavLink>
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
        </nav>
      </div>
    </header>
  )
}

export default Header
