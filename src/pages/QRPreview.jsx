import QRCard from '../components/QRCard'
import { useProducts } from '../hooks/useProducts'

function QRPreview() {
  const { urunler, yukleniyor, hata } = useProducts()

  return (
    <section className="bolum">
      <div className="bolum-baslik">
        <h2>QR Önizleme (geçici sayfa)</h2>
      </div>

      {yukleniyor && <p>Yükleniyor...</p>}
      {hata && <p>Ürünler yüklenemedi: {hata}</p>}
      {!yukleniyor && !hata && urunler.length === 0 && <p>Ürün bulunamadı.</p>}

      <div className="qr-grid">
        {urunler.map((u) => (
          <QRCard key={u.id} urun={u} />
        ))}
      </div>
    </section>
  )
}

export default QRPreview
