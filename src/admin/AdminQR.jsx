import QRCard from '../components/QRCard'
import { useProducts } from '../hooks/useProducts'

function AdminQR() {
  const { urunler, yukleniyor, hata } = useProducts()

  return (
    <>
      <h1 className="admin-baslik">QR Kodlar</h1>

      {yukleniyor && <p>Yükleniyor...</p>}
      {hata && <p className="login-hata">Ürünler yüklenemedi: {hata}</p>}
      {!yukleniyor && !hata && urunler.length === 0 && <p>Ürün bulunamadı.</p>}

      <div className="qr-grid">
        {urunler.map((u) => (
          <QRCard key={u.id} urun={u} />
        ))}
      </div>
    </>
  )
}

export default AdminQR
