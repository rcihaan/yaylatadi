import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import CategoryForm from './CategoryForm'
import './AdminProducts.css'

function AdminCategories() {
  const [kategoriler, setKategoriler] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')
  const [bilgi, setBilgi] = useState('')
  const [form, setForm] = useState(null) // null = kapalı, 'yeni' = ekleme, {kategori} = düzenleme
  const [kaydediliyor, setKaydediliyor] = useState(false)
  const [formHata, setFormHata] = useState('')
  const [yenile, setYenile] = useState(0)

  useEffect(() => {
    let iptal = false

    async function getir() {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name, slug, description, image_url, is_active, products(count)')
        .order('name')

      if (iptal) return
      if (error) {
        setHata(error.message)
      } else {
        setHata('')
        setKategoriler(data)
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

  const urunSayisi = (k) => k.products?.[0]?.count ?? 0

  const kaydet = async (veri) => {
    setKaydediliyor(true)
    setFormHata('')

    let sonuc
    if (form === 'yeni') {
      sonuc = await supabase.from('categories').insert(veri)
    } else {
      // Slug düzenlemede asla değiştirilmez
      const { slug, ...guncellenecek } = veri
      void slug
      sonuc = await supabase.from('categories').update(guncellenecek).eq('id', form.kategori.id)
    }

    setKaydediliyor(false)

    if (sonuc.error) {
      if (sonuc.error.code === '23505') {
        setFormHata('Bu kategori adresi (slug) zaten kullanılıyor. Lütfen farklı bir adres yaz.')
      } else {
        setFormHata('Kaydedilemedi: ' + sonuc.error.message)
      }
      return
    }

    mesajGoster(form === 'yeni' ? 'Kategori eklendi ✓' : 'Kategori güncellendi ✓')
    setForm(null)
    setYenile((n) => n + 1)
  }

  const durumDegistir = async (kategori) => {
    const { error } = await supabase
      .from('categories')
      .update({ is_active: !kategori.is_active })
      .eq('id', kategori.id)

    if (error) return setHata('Durum değiştirilemedi: ' + error.message)
    setKategoriler((liste) =>
      liste.map((k) => (k.id === kategori.id ? { ...k, is_active: !k.is_active } : k))
    )
  }

  const sil = async (kategori) => {
    const adet = urunSayisi(kategori)
    const uyari =
      adet > 0
        ? `Bu kategoride ${adet} ürün var. Kategori silinirse bu ürünler SİLİNMEZ, "kategorisiz" olarak kalır.\n\n`
        : ''

    const eminMi = window.confirm(
      `"${kategori.name}" kategorisi kalıcı olarak silinecek. Bu işlem geri alınamaz.\n\n${uyari}Devam edilsin mi?`
    )
    if (!eminMi) return

    const { error } = await supabase.from('categories').delete().eq('id', kategori.id)
    if (error) return setHata('Silinemedi: ' + error.message)

    mesajGoster('Kategori silindi ✓')
    setYenile((n) => n + 1)
  }

  if (form) {
    return (
      <>
        <h1 className="admin-baslik">Kategoriler</h1>
        <CategoryForm
          key={form === 'yeni' ? 'yeni' : form.kategori.id}
          kategori={form === 'yeni' ? null : form.kategori}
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
        <h1 className="admin-baslik">Kategoriler</h1>
        <button className="btn btn-ana" style={{ cursor: 'pointer' }} onClick={() => setForm('yeni')}>
          + Yeni kategori
        </button>
      </div>

      {bilgi && <p className="basari">{bilgi}</p>}
      {hata && <p className="login-hata" style={{ marginBottom: '14px' }}>{hata}</p>}

      {yukleniyor && <p>Yükleniyor...</p>}
      {!yukleniyor && kategoriler.length === 0 && (
        <div className="admin-kutu">
          <p>Henüz kategori yok. "+ Yeni kategori" düğmesiyle ilk kategoriyi ekle.</p>
        </div>
      )}

      {kategoriler.length > 0 && (
        <div className="tablo-kap">
          <table className="tablo">
            <thead>
              <tr>
                <th>Kategori</th>
                <th>Ürün sayısı</th>
                <th>Durum</th>
                <th>İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {kategoriler.map((k) => (
                <tr key={k.id} className={k.is_active ? '' : 'pasif-satir'}>
                  <td>
                    <strong>{k.name}</strong>
                    <br />
                    <small>{k.description || 'Açıklama yok'}</small>
                  </td>
                  <td>{urunSayisi(k)}</td>
                  <td>
                    <button
                      className={`durum ${k.is_active ? 'aktif' : 'pasif'}`}
                      onClick={() => durumDegistir(k)}
                      title="Durumu değiştirmek için tıkla"
                    >
                      {k.is_active ? 'Aktif' : 'Pasif'}
                    </button>
                  </td>
                  <td>
                    <div className="islemler">
                      <button onClick={() => setForm({ kategori: k })}>Düzenle</button>
                      <button className="tehlike" onClick={() => sil(k)}>Sil</button>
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

export default AdminCategories
