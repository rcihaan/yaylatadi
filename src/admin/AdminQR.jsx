import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import QRCard from '../components/QRCard'
import SiteQRCard from '../components/SiteQRCard'
import './AdminProducts.css'
import './ProductAdmin.css'

const SAYFA = 12

function AdminQR() {
  const [urunler, setUrunler] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')
  const [arama, setArama] = useState('')
  const [durum, setDurum] = useState('hepsi')
  const [gorunenAdet, setGorunenAdet] = useState(SAYFA)

  useEffect(() => {
    let iptal = false
    supabase
      .from('products')
      .select('id, name, slug, is_active')
      .order('name')
      .then(({ data, error }) => {
        if (iptal) return
        if (error) setHata(error.message)
        else setUrunler(data)
        setYukleniyor(false)
      })
    return () => {
      iptal = true
    }
  }, [])

  const filtreli = urunler.filter((u) => {
    if (durum === 'aktif' && !u.is_active) return false
    if (durum === 'pasif' && u.is_active) return false
    const a = arama.trim().toLocaleLowerCase('tr-TR')
    if (!a) return true
    return u.name.toLocaleLowerCase('tr-TR').includes(a) || u.slug.includes(a)
  })

  const gorunen = filtreli.slice(0, gorunenAdet)

  return (
    <>
      <h1 className="admin-baslik">QR kodlar</h1>

      <SiteQRCard />

      {hata && <p className="login-hata" style={{ marginBottom: '14px' }}>Ürünler yüklenemedi: {hata}</p>}

      <div className="u-araclar">
        <input
          className="arama"
          placeholder="Ürün veya adres ara..."
          value={arama}
          onChange={(e) => {
            setArama(e.target.value)
            setGorunenAdet(SAYFA)
          }}
        />
        <select
          value={durum}
          onChange={(e) => {
            setDurum(e.target.value)
            setGorunenAdet(SAYFA)
          }}
          aria-label="Durum"
        >
          <option value="hepsi">Tüm ürünler</option>
          <option value="aktif">Yalnızca yayında</option>
          <option value="pasif">Yalnızca taslak</option>
        </select>
      </div>

      {!yukleniyor && <p className="sonuc-bilgi">{filtreli.length} ürün</p>}

      {yukleniyor && <p>Yükleniyor...</p>}
      {!yukleniyor && !hata && urunler.length === 0 && (
        <div className="admin-kutu">
          <p>Henüz ürün yok. Önce Ürünler sayfasından ürün ekle.</p>
        </div>
      )}
      {!yukleniyor && urunler.length > 0 && filtreli.length === 0 && <p>Uygun ürün yok.</p>}

      <div className="qr-grid">
        {gorunen.map((u) => (
          <QRCard key={u.id} urun={u} />
        ))}
      </div>

      {filtreli.length > gorunenAdet && (
        <div className="qr-daha">
          <button className="btn btn-ikinci" onClick={() => setGorunenAdet((n) => n + SAYFA)}>
            Daha fazla göster ({filtreli.length - gorunenAdet} ürün daha)
          </button>
        </div>
      )}
    </>
  )
}

export default AdminQR
