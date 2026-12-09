import { useEffect, useState } from 'react'
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import './AdminLayout.css'

function AdminLayout() {
  const { oturum, cikisYap } = useAuth()
  const { pathname } = useLocation()
  const [okunmamis, setOkunmamis] = useState(0)

  // Sayfa değiştikçe okunmamış mesaj sayısını yenile
  useEffect(() => {
    let iptal = false
    supabase
      .from('contact_messages')
      .select('*', { count: 'exact', head: true })
      .eq('is_read', false)
      .then(({ count }) => {
        if (!iptal) setOkunmamis(count ?? 0)
      })
    return () => {
      iptal = true
    }
  }, [pathname])

  return (
    <div className="admin">
      <aside className="admin-yan">
        <Link to="/admin" className="admin-marka">
          <img src="/logo.png" alt="YAYLATADI" />
          <span>Yönetim</span>
        </Link>

        <nav className="admin-menu">
          <NavLink to="/admin" end>Dashboard</NavLink>
          <NavLink to="/admin/products">Ürünler</NavLink>
          <NavLink to="/admin/categories">Kategoriler</NavLink>
                    <NavLink to="/admin/banners">Bannerlar</NavLink>
                    <NavLink to="/admin/orders">Siparişler</NavLink>
          <NavLink to="/admin/messages">
            Mesajlar
            {okunmamis > 0 && <span className="menu-rozet">{okunmamis}</span>}
          </NavLink>
          <NavLink to="/admin/qr">QR Kodlar</NavLink>
          <NavLink to="/admin/settings">Ayarlar</NavLink>
        </nav>

        <div className="admin-alt">
          <Link to="/" target="_blank" rel="noreferrer">Siteyi aç ↗</Link>
          <small>{oturum?.user?.email}</small>
          <button onClick={cikisYap}>Çıkış yap</button>
        </div>
      </aside>

      <main className="admin-icerik">
        <Outlet />
      </main>
    </div>
  )
}

export default AdminLayout
