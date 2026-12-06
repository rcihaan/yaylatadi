import { NavLink, Outlet, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import './AdminLayout.css'

function AdminLayout() {
  const { oturum, cikisYap } = useAuth()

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
