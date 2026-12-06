import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { gorselIsle, gorselSil } from '../utils/gorsel'
import ProductForm from './ProductForm'
import './AdminProducts.css'

function AdminProducts() {
  const [urunler, setUrunler] = useState([])
  const [kategoriler, setKategoriler] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')
  const [bilgi, setBilgi] = useState('')
  const [arama, setArama] = useState('')
  const [form, setForm] = useState(null) // null = kapalı, 'yeni' = ekleme, {urun} = düzenleme
  const [kaydediliyor, setKaydediliyor] = useState(false)
  const [formHata, setFormHata] = useState('')
  const [yenile, setYenile] = useState(0)

  useEffect(() => {
    let iptal = false

    async function getir() {
      const [u, k] = await Promise.all([
        supabase
          .from('products')
          .select('id, name, slug, description, price, image_url, category_id, is_active, is_featured, categories(name)')
          .order('created_at', { ascending: false }),
        supabase.from('categories').select('id, name, is_active').order('name'),
      ])
      if (iptal) return

      if (u.error || k.error) {
        setHata((u.error || k.error).message)
      } else {
        setHata('')
        setUrunler(u.data)
        setKategoriler(k.data)
      }
      setYukleniyor(false)
    }

    getir()
    return () => {
      iptal = true
    }
  }, [yenile])

  const mesajGoster = (metin) => {
    setBilgi(metin)
    setTimeout(() => setBilgi(''), 3000)
  }

  const kaydet = async (veri, gorsel) => {
    setKaydediliyor(true)
    setFormHata('')

    const eskiUrl = form === 'yeni' ? null : form.urun.image_url

    // 1) Fotoğrafı hazırla (gerekirse yükle)
    let g
    try {
      g = await gorselIsle('products', eskiUrl, gorsel)
    } catch (e) {
      setKaydediliyor(false)
      return setFormHata('Fotoğraf yüklenemedi: ' + e.message)
    }
    if (g.imageUrl !== undefined) veri.image_url = g.imageUrl

    // 2) Veritabanına kaydet
    let sonuc
    if (form === 'yeni') {
      sonuc = await supabase.from('products').insert(veri)
    } else {
      // Slug düzenlemede asla değiştirilmez
      const { slug, ...guncellenecek } = veri
      void slug
      sonuc = await supabase.from('products').update(guncellenecek).eq('id', form.urun.id)
    }

    setKaydediliyor(false)

    if (sonuc.error) {
      // Kayıt olmadıysa yeni yüklenen fotoğrafı da temizle
      await gorselSil('products', g.yeniYuklenen)
      if (sonuc.error.code === '23505') {
        setFormHata('Bu ürün adresi (slug) zaten kullanılıyor. Lütfen farklı bir adres yaz.')
      } else {
        setFormHata('Kaydedilemedi: ' + sonuc.error.message)
      }
      return
    }

    // 3) Kayıt başarılıysa eski fotoğrafı sil
    await gorselSil('products', g.silinecek)

    mesajGoster(form === 'yeni' ? 'Ürün eklendi ✓' : 'Ürün güncellendi ✓')
    setForm(null)
    setYenile((n) => n + 1)
  }

  const durumDegistir = async (urun) => {
    const { error } = await supabase
      .from('products')
      .update({ is_active: !urun.is_active })
      .eq('id', urun.id)

    if (error) return setHata('Durum değiştirilemedi: ' + error.message)
    setUrunler((liste) =>
      liste.map((u) => (u.id === urun.id ? { ...u, is_active: !u.is_active } : u))
    )
  }

  const sil = async (urun) => {
    const eminMi = window.confirm(
      `"${urun.name}" ürünü kalıcı olarak silinecek. Bu işlem geri alınamaz ve bu ürünün QR kodu çalışmaz hale gelir.\n\nDevam edilsin mi?`
    )
    if (!eminMi) return

    const { error } = await supabase.from('products').delete().eq('id', urun.id)
    if (error) return setHata('Silinemedi: ' + error.message)

    await gorselSil('products', urun.image_url)

    mesajGoster('Ürün silindi ✓')
    setYenile((n) => n + 1)
  }

  const gorunen = urunler.filter((u) => {
    const a = arama.trim().toLocaleLowerCase('tr-TR')
    if (!a) return true
    return (
      u.name.toLocaleLowerCase('tr-TR').includes(a) ||
      u.slug.includes(a) ||
      (u.categories?.name ?? '').toLocaleLowerCase('tr-TR').includes(a)
    )
  })

  if (form) {
    return (
      <>
        <h1 className="admin-baslik">Ürünler</h1>
        <ProductForm
          key={form === 'yeni' ? 'yeni' : form.urun.id}
          urun={form === 'yeni' ? null : form.urun}
          kategoriler={kategoriler}
          onKaydet={kaydet}
          onIptal={() => {
            setForm(null)
            setFormHata('')
          }}
          kaydediliyor={kaydediliyor}
          hata={formHata}
        />
      </>
    )
  }

  return (
    <>
      <div className="admin-ust">
        <h1 className="admin-baslik">Ürünler</h1>
        <button className="btn btn-ana" style={{ cursor: 'pointer' }} onClick={() => setForm('yeni')}>
          + Yeni ürün
        </button>
      </div>

      {bilgi && <p className="basari">{bilgi}</p>}
      {hata && <p className="login-hata" style={{ marginBottom: '14px' }}>{hata}</p>}

      <input
        className="arama"
        placeholder="Ürün, adres veya kategori ara..."
        value={arama}
        onChange={(e) => setArama(e.target.value)}
      />

      {yukleniyor && <p>Yükleniyor...</p>}
      {!yukleniyor && urunler.length === 0 && (
        <div className="admin-kutu">
          <p>Henüz ürün yok. "+ Yeni ürün" düğmesiyle ilk ürünü ekle.</p>
        </div>
      )}
      {!yukleniyor && urunler.length > 0 && gorunen.length === 0 && <p>Aramaya uygun ürün yok.</p>}

      {gorunen.length > 0 && (
        <div className="tablo-kap">
          <table className="tablo">
            <thead>
              <tr>
                <th>Görsel</th>
                <th>Ürün</th>
                <th>Kategori</th>
                <th>Fiyat</th>
                <th>Durum</th>
                <th>İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {gorunen.map((u) => (
                <tr key={u.id} className={u.is_active ? '' : 'pasif-satir'}>
                  <td>
                    <div className="kucuk-gorsel">
                      {u.image_url ? <img src={u.image_url} alt="" /> : <span>Yok</span>}
                    </div>
                  </td>
                  <td>
                    <strong>{u.name}</strong>
                    {u.is_featured && <span className="etiket">Öne çıkan</span>}
                    <br />
                    <small>/product/{u.slug}</small>
                  </td>
                  <td>{u.categories?.name ?? '—'}</td>
                  <td>
                    {u.price !== null
                      ? Number(u.price).toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + ' ₺'
                      : '—'}
                  </td>
                  <td>
                    <button
                      className={`durum ${u.is_active ? 'aktif' : 'pasif'}`}
                      onClick={() => durumDegistir(u)}
                      title="Durumu değiştirmek için tıkla"
                    >
                      {u.is_active ? 'Aktif' : 'Pasif'}
                    </button>
                  </td>
                  <td>
                    <div className="islemler">
                      <button onClick={() => setForm({ urun: u })}>Düzenle</button>
                      <button className="tehlike" onClick={() => sil(u)}>Sil</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

export default AdminProducts
