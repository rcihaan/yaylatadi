import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

async function say(tablo, aktif) {
  let sorgu = supabase.from(tablo).select('*', { count: 'exact', head: true })
  if (aktif !== undefined) sorgu = sorgu.eq('is_active', aktif)
  const { count, error } = await sorgu
  if (error) throw error
  return count
}

function Dashboard() {
  const [veri, setVeri] = useState(null)
  const [hata, setHata] = useState('')

  useEffect(() => {
    let iptal = false
    Promise.all([
      say('products'),
      say('categories'),
      say('products', true),
      say('products', false),
    ])
      .then(([urun, kategori, aktif, pasif]) => {
        if (!iptal) setVeri({ urun, kategori, aktif, pasif })
      })
      .catch((e) => {
        if (!iptal) setHata(e.message)
      })
    return () => {
      iptal = true
    }
  }, [])

  const deger = (v) => (veri ? v : '…')

  return (
    <>
      <h1 className="admin-baslik">Dashboard</h1>

      {hata && <p className="login-hata">İstatistikler yüklenemedi: {hata}</p>}

      <div className="istatistik-grid">
        <div className="istatistik">
          <span>Toplam ürün</span>
          <strong>{deger(veri?.urun)}</strong>
        </div>
        <div className="istatistik">
          <span>Toplam kategori</span>
          <strong>{deger(veri?.kategori)}</strong>
        </div>
        <div className="istatistik">
          <span>Aktif ürün</span>
          <strong>{deger(veri?.aktif)}</strong>
        </div>
        <div className="istatistik">
          <span>Pasif ürün</span>
          <strong>{deger(veri?.pasif)}</strong>
        </div>
      </div>

      <div className="admin-kutu">
        <h3 style={{ marginBottom: '14px' }}>Hızlı işlemler</h3>
        <div className="hizli-linkler">
          <Link to="/admin/products" className="btn btn-ana">Ürünleri yönet</Link>
          <Link to="/admin/categories" className="btn btn-ikinci">Kategorileri yönet</Link>
          <Link to="/admin/qr" className="btn btn-ikinci">QR kodlar</Link>
        </div>
      </div>
    </>
  )
}

export default Dashboard
