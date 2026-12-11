import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { useCart } from '../hooks/useCart'
import { useFavorites } from '../hooks/useFavorites'
import Kalp from './Kalp'
import SearchBox from './SearchBox'
import './Header.css'

function Header() {
  const [menuAcik, setMenuAcik] = useState(false)
  const [aramaAcik, setAramaAcik] = useState(false)
  const ayar = useSiteSettings()
  const { toplamAdet } = useCart()
  const { adet: favoriAdet } = useFavorites()

  const menuKapat = () => setMenuAcik(false)
  const aramaKapat = () => setAramaAcik(false)

  return (
    <header className="header">
      <div className="header-ic" data-nosnippet>
        <div className="header-sol">
          <button
            className="menu-dugme"
            onClick={() => {
              setMenuAcik(!menuAcik)
              setAramaAcik(false)
            }}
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

        <Link
          to="/"
          className="header-logo"
          onClick={() => {
            menuKapat()
            aramaKapat()
          }}
          aria-label="YaylaTadı ana sayfa"
        >
          <img
            className="logo-tam"
            src="/logo-seffaf.png"
            alt="YaylaTadı"
            decoding="async"
            onError={(e) => {
              e.currentTarget.onerror = null
              e.currentTarget.src = '/logo.png'
            }}
          />
          <img
            className="logo-simge"
            src="/logo-simge.png"
            alt="YaylaTadı"
            decoding="async"
            onError={(e) => {
              e.currentTarget.onerror = null
              e.currentTarget.src = '/logo-seffaf.png'
            }}
          />
        </Link>

        <div className="header-sag">
          <button
            type="button"
            className="header-sepet arama-dugme"
            onClick={() => {
              setAramaAcik((a) => !a)
              setMenuAcik(false)
            }}
            aria-label="Ara"
            aria-expanded={aramaAcik}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="m16 16 4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>

          <NavLink
            to="/favoriler"
            className="header-sepet"
            onClick={() => {
              menuKapat()
              aramaKapat()
            }}
            aria-label={`Favoriler, ${favoriAdet} ürün`}
          >
            <Kalp boyut={22} />
            {favoriAdet > 0 && <span className="sepet-rozet">{favoriAdet}</span>}
          </NavLink>

          {ayar.shop_enabled && (
            <NavLink
              to="/sepet"
              className="header-sepet"
              onClick={() => {
                menuKapat()
                aramaKapat()
              }}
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

      {aramaAcik && <SearchBox onKapat={aramaKapat} />}
    </header>
  )
}

export default Header
