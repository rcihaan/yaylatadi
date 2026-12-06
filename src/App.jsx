import { BrowserRouter, Routes, Route } from 'react-router-dom'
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
import Dashboard from './admin/Dashboard'
import ProtectedRoute from './admin/ProtectedRoute'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <Header />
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
                    <Dashboard />
                  </ProtectedRoute>
                }
              />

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
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
