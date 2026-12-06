import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AuthProvider } from './lib/AuthProvider'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import Categories from './pages/Categories'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import QRPreview from './pages/QRPreview'
import SupabaseTest from './pages/SupabaseTest'
import Login from './admin/Login'
import ProtectedRoute from './admin/ProtectedRoute'
import AdminLayout from './admin/AdminLayout'
import Dashboard from './admin/Dashboard'
import AdminProducts from './admin/AdminProducts'
import AdminCategories from './admin/AdminCategories'
import AdminQR from './admin/AdminQR'
import AdminSettings from './admin/AdminSettings'

function Duzen() {
  const { pathname } = useLocation()
  const yonetimde = pathname.startsWith('/admin')

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {!yonetimde && <Header />}
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/kategoriler" element={<Categories />} />
          <Route path="/urunler" element={<Products />} />
          <Route path="/product/:slug" element={<ProductDetail />} />
          <Route path="/qr-onizleme" element={<QRPreview />} />
          <Route path="/supabase-test" element={<SupabaseTest />} />

          <Route path="/admin/login" element={<Login />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="qr" element={<AdminQR />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          <Route
            path="*"
            element={
              <section className="bolum" style={{ textAlign: 'center' }}>
                <h2>Sayfa bulunamadı</h2>
                <p style={{ color: 'var(--renk-yazi-soluk)', marginTop: '12px' }}>
                  Aradığınız sayfa mevcut değil.
                </p>
              </section>
            }
          />
        </Routes>
      </main>
      {!yonetimde && <Footer />}
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Duzen />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
