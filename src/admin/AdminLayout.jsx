import { useEffect, useState } from 'react'
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import './AdminLayout.css'

const GRUPLAR = [
  { baslik: null, ogeler: [{ yol: '/admin', ad: 'Dashboard', son: true }] },
  {
    baslik: 'Katalog',
    ogeler: [
      { yol: '/admin/products', ad: 'Ürünler' },
      { yol: '/admin/categories', ad: 'Kategoriler' },
    ],
  },
  {
    baslik: 'Ana sayfa',
    ogeler: [
      { yol: '/admin/home', ad: 'Ana sayfa yazıları' },
      { yol: '/admin/banners', ad: 'Bannerlar' },
    ],
  },
  { baslik: 'Satış', ogeler: [{ yol: '/admin/orders', ad: 'Siparişler', rozet: 'siparis' }] },
  { baslik: 'İletişim', ogeler: [{ yol: '/admin/messages', ad: 'Mesajlar', rozet: 'mesaj' }] },
  {
    baslik: 'Araçlar',
    ogeler: [
      { yol: '/admin/qr', ad: 'QR kodlar' },
      { yol: '/admin/settings', ad: 'Ayarlar' },
    ],
  },
]

function AdminLayout() {
  const { oturum, cikisYap } = useAuth()
  const { pathname } = useLocation()
  const [menuAcik, setMenuAcik] = useState(false)
  const [sayilar, setSayilar] = useState({ mesaj: 0, siparis: 0 })

  // Sayfa değiştikçe rozet sayılarını yenile (tablo yoksa ya da hata olursa 0 kalır)
  useEffect(() => {
    let iptal = false
    Promise.all([
      supabase.from('contact_messages').select('*', { count: 'exact', head: true }).eq('is_read', false),
      supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'paid'),
    ]).then(([m, s]) => {
      if (!iptal) setSayilar({ mesaj: m.count ?? 0, siparis: s.count ?? 0 })
    })
    return () => {
      iptal = true
    }
  }, [pathname])

  // Telefonda menü açıkken Esc ile kapanır ve arka plan kaymaz
  useEffect(() => {
    if (!menuAcik) return
    const tus = (e) => {
      if (e.key === 'Escape') setMenuAcik(false)
    }
    window.addEventListener('keydown', tus)
    const eski = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', tus)
      document.body.style.overflow = eski
    }
  }, [menuAcik])

  const kapat = () => setMenuAcik(false)
  const toplamBekleyen = sayilar.mesaj + sayilar.siparis

  return (
    <div className="admin">
      <div className="admin-mobil-bar">
        <button
          type="button"
          className="admin-menu-dugme"
          onClick={() => setMenuAcik(true)}
          aria-label="Menüyü aç"
        >
          ☰
          {toplamBekleyen > 0 && <span className="menu-rozet menu-rozet-kucuk">{toplamBekleyen}</span>}
        </button>
        <Link to="/admin" className="admin-mobil-marka">
          <img src="/logo.png" alt="" />
          <span>Yönetim</span>
        </Link>
      </div>

      {menuAcik && <div className="admin-arka" onClick={kapat} role="presentation" />}

      <aside className={`admin-yan ${menuAcik ? 'acik' : ''}`}>
        <div className="admin-marka">
          <img src="/logo.png" alt="" />
          <div>
            <strong>YaylaTadı</strong>
            <small>Yönetim paneli</small>
          </div>
          <button type="button" className="admin-yan-kapat" onClick={kapat} aria-label="Menüyü kapat">
            ✕
          </button>
        </div>

        <nav className="admin-menu" aria-label="Yönetim menüsü">
          {GRUPLAR.map((g, i) => (
            <div className="admin-grup" key={i}>
              {g.baslik && <p className="admin-grup-baslik">{g.baslik}</p>}
              {g.ogeler.map((o) => (
                <NavLink key={o.yol} to={o.yol} end={o.son} onClick={kapat}>
                  <span>{o.ad}</span>
                  {o.rozet && sayilar[o.rozet] > 0 && <span className="menu-rozet">{sayilar[o.rozet]}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="admin-alt">
          <Link to="/" target="_blank" rel="noreferrer">Siteyi aç ↗</Link>
          <small>{oturum?.user?.email}</small>
          <button type="button" onClick={cikisYap}>Çıkış yap</button>
        </div>
      </aside>

      <main className="admin-icerik">
        <Outlet />
      </main>
    </div>
  )
}

export default AdminLayout
