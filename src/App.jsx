import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom'
import { AuthProvider } from './lib/AuthProvider'
import { CartProvider } from './lib/CartProvider'
import { FavoritesProvider } from './lib/FavoritesProvider'
import Header from './components/Header'
import Footer from './components/Footer'
import WhatsAppButton from './components/WhatsAppButton'
import AnnouncementBar from './components/AnnouncementBar'
import CartDrawer from './components/CartDrawer'
import ScrollToTop from './components/ScrollToTop'
import Home from './pages/Home'
import Categories from './pages/Categories'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import About from './pages/About'
import Contact from './pages/Contact'
import Privacy from './pages/Privacy'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderStatus from './pages/OrderStatus'
import Favorites from './pages/Favorites'
import { SalesContract, PreInfo, ReturnsDelivery } from './pages/Legal'

// Yönetim paneli yalnızca girilince yüklenir
const Login = lazy(() => import('./admin/Login'))
const ProtectedRoute = lazy(() => import('./admin/ProtectedRoute'))
const AdminLayout = lazy(() => import('./admin/AdminLayout'))
const Dashboard = lazy(() => import('./admin/Dashboard'))
const AdminProducts = lazy(() => import('./admin/AdminProducts'))
const AdminCategories = lazy(() => import('./admin/AdminCategories'))
const AdminMessages = lazy(() => import('./admin/AdminMessages'))
const AdminOrders = lazy(() => import('./admin/AdminOrders'))
const AdminBanners = lazy(() => import('./admin/AdminBanners'))
const AdminHome = lazy(() => import('./admin/AdminHome'))
const AdminQR = lazy(() => import('./admin/AdminQR'))
const AdminSettings = lazy(() => import('./admin/AdminSettings'))

// Eski basılı QR'lar çalışsın: /product/slug -> /urunler/slug
function EskiUrunYonlendir() {
  const { slug } = useParams()
  return <Navigate to={`/urunler/${slug}`} replace />
}

// /kategoriler/slug -> /urunler?kategori=slug
function KategoriYonlendir() {
  const { slug } = useParams()
  return <Navigate to={`/urunler?kategori=${slug}`} replace />
}

function Duzen() {
  const { pathname } = useLocation()
  const yonetimde = pathname.startsWith('/admin')

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <ScrollToTop />
      {!yonetimde && <AnnouncementBar />}
      {!yonetimde && <Header />}
      <main style={{ flex: 1 }}>
        <Suspense fallback={<section className="bolum"><p>Yükleniyor...</p></section>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/kategoriler" element={<Categories />} />
            <Route path="/kategoriler/:slug" element={<KategoriYonlendir />} />
            <Route path="/urunler" element={<Products />} />
            <Route path="/urunler/:slug" element={<ProductDetail />} />
            <Route path="/product/:slug" element={<EskiUrunYonlendir />} />
            <Route path="/hakkimizda" element={<About />} />
            <Route path="/iletisim" element={<Contact />} />
            <Route path="/aydinlatma" element={<Privacy />} />
            <Route path="/mesafeli-satis" element={<SalesContract />} />
            <Route path="/on-bilgilendirme" element={<PreInfo />} />
            <Route path="/iade-teslimat" element={<ReturnsDelivery />} />
            <Route path="/sepet" element={<Cart />} />
            <Route path="/odeme" element={<Checkout />} />
            <Route path="/siparis/:token" element={<OrderStatus />} />
            <Route path="/favoriler" element={<Favorites />} />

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
              <Route path="home" element={<AdminHome />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="categories" element={<AdminCategories />} />
              <Route path="banners" element={<AdminBanners />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="messages" element={<AdminMessages />} />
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
        </Suspense>
      </main>
      {!yonetimde && <Footer />}
      {!yonetimde && <WhatsAppButton />}
      {!yonetimde && <CartDrawer />}
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <FavoritesProvider>
            <Duzen />
          </FavoritesProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
