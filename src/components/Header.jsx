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
          <img src="/logo.png" alt="YAYLATADI" />
          <span>YAYLATADI</span>
        </Link>

        <button
          className="menu-dugme"
          onClick={() => setMenuAcik(!menuAcik)}
          aria-label="Menüyü aç/kapat"
        >
          {menuAcik ? '✕' : '☰'}
        </button>

        <nav className={`header-menu ${menuAcik ? 'acik' : ''}`}>
          <NavLink to="/" end onClick={menuKapat}>Ana Sayfa</NavLink>
          <NavLink to="/kategoriler" onClick={menuKapat}>Kategoriler</NavLink>
          <NavLink to="/urunler" onClick={menuKapat}>Ürünler</NavLink>
        </nav>
      </div>
    </header>
  )
}

export default Header
