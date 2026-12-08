import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { gorselIsle, gorselSil } from '../utils/gorsel'
import CategoryForm from './CategoryForm'
import ConfirmDialog from './ConfirmDialog'
import Toast from './Toast'
import './AdminProducts.css'

function AdminCategories() {
  const [kategoriler, setKategoriler] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')
  const [bildirim, setBildirim] = useState({ mesaj: '', tur: 'basari' })
  const [form, setForm] = useState(null) // null = kapalı, 'yeni' = ekleme, {kategori} = düzenleme
  const [kaydediliyor, setKaydediliyor] = useState(false)
  const [formHata, setFormHata] = useState('')
  const [yenile, setYenile] = useState(0)
  const [silinecek, setSilinecek] = useState(null)

  const bildir = (mesaj, tur = 'basari') => setBildirim({ mesaj, tur })
  const bildirimKapat = useCallback(() => setBildirim({ mesaj: '', tur: 'basari' }), [])

  useEffect(() => {
    let iptal = false

    async function getir() {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name, slug, description, image_url, is_active, sort_order, products(count)')
        .order('sort_order', { ascending: true })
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

  const urunSayisi = (k) => k.products?.[0]?.count ?? 0

  const kaydet = async (veri, gorsel) => {
    setKaydediliyor(true)
    setFormHata('')

    const eskiUrl = form === 'yeni' ? null : form.kategori.image_url

    let g
    try {
      g = await gorselIsle('categories', eskiUrl, gorsel)
    } catch (e) {
      setKaydediliyor(false)
      return setFormHata('Fotoğraf yüklenemedi: ' + e.message)
    }
    if (g.imageUrl !== undefined) veri.image_url = g.imageUrl

    let sonuc
    if (form === 'yeni') {
      // Yeni kategori sıranın sonuna eklenir
      veri.sort_order = kategoriler.reduce((m, k) => Math.max(m, k.sort_order ?? 0), -1) + 1
      sonuc = await supabase.from('categories').insert(veri)
    } else {
      // Slug düzenlemede asla değiştirilmez
      const { slug, ...guncellenecek } = veri
      void slug
      sonuc = await supabase.from('categories').update(guncellenecek).eq('id', form.kategori.id)
    }

    setKaydediliyor(false)

    if (sonuc.error) {
      await gorselSil('categories', g.yeniYuklenen)
      if (sonuc.error.code === '23505') {
        setFormHata('Bu kategori adresi (slug) zaten kullanılıyor. Lütfen farklı bir adres yaz.')
      } else {
        setFormHata('Kaydedilemedi: ' + sonuc.error.message)
      }
      return
    }

    await gorselSil('categories', g.silinecek)

    bildir(form === 'yeni' ? 'Kategori eklendi ✓' : 'Kategori güncellendi ✓')
    setForm(null)
    setYenile((n) => n + 1)
  }

  const durumDegistir = async (kategori) => {
    const { error } = await supabase
      .from('categories')
      .update({ is_active: !kategori.is_active })
      .eq('id', kategori.id)

    if (error) return bildir('Durum değiştirilemedi: ' + error.message, 'hata')
    setKategoriler((liste) =>
      liste.map((k) => (k.id === kategori.id ? { ...k, is_active: !k.is_active } : k))
    )
    bildir(kategori.is_active ? 'Kategori pasif yapıldı (sitede gizli)' : 'Kategori aktif yapıldı')
  }

  const tasi = async (id, yon) => {
    const i = kategoriler.findIndex((k) => k.id === id)
    const j = i + yon
    if (i < 0 || j < 0 || j >= kategoriler.length) return

    const yeni = [...kategoriler]
    const gecici = yeni[i]
    yeni[i] = yeni[j]
    yeni[j] = gecici

    const degisenler = yeni
      .map((k, n) => ({ k, n }))
      .filter(({ k, n }) => k.sort_order !== n)

    const sonuclar = await Promise.all(
      degisenler.map(({ k, n }) =>
        supabase.from('categories').update({ sort_order: n }).eq('id', k.id)
      )
    )
    const sorun = sonuclar.find((s) => s.error)
    if (sorun) return bildir('Sıra değiştirilemedi: ' + sorun.error.message, 'hata')

    setKategoriler(yeni.map((k, n) => ({ ...k, sort_order: n })))
  }

  const silOnayli = async () => {
    const kategori = silinecek
    setSilinecek(null)

    const { error } = await supabase.from('categories').delete().eq('id', kategori.id)
    if (error) return bildir('Silinemedi: ' + error.message, 'hata')

    await gorselSil('categories', kategori.image_url)

    bildir('Kategori silindi ✓')
    setYenile((n) => n + 1)
  }

  const silMesaji = (k) => {
    const adet = urunSayisi(k)
    const urunNotu =
      adet > 0
        ? `Bu kategoride ${adet} ürün var. Ürünler SİLİNMEZ, "kategorisiz" olarak kalır.\n\n`
        : ''
    return `"${k.name}" kategorisi kalıcı olarak silinecek. Bu işlem geri alınamaz.\n\n${urunNotu}Kategoriyi silmek yerine sitede gizlemek istiyorsan "Pasif" yapabilirsin.`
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
                <th>Sıra</th>
                <th>Görsel</th>
                <th>Kategori</th>
                <th>Ürün sayısı</th>
                <th>Durum</th>
                <th>İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {kategoriler.map((k, i) => (
                <tr key={k.id} className={k.is_active ? '' : 'pasif-satir'}>
                  <td>
                    <div className="sira-hucre">
                      <button
                        className="sira-btn"
                        onClick={() => tasi(k.id, -1)}
                        disabled={i === 0}
                        aria-label="Yukarı taşı"
                      >
                        ▲
                      </button>
                      <button
                        className="sira-btn"
                        onClick={() => tasi(k.id, 1)}
                        disabled={i === kategoriler.length - 1}
                        aria-label="Aşağı taşı"
                      >
                        ▼
                      </button>
                    </div>
                  </td>
                  <td>
                    <div className="kucuk-gorsel">
                      {k.image_url ? <img src={k.image_url} alt="" /> : <span>Yok</span>}
                    </div>
                  </td>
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
                      <button className="tehlike" onClick={() => setSilinecek(k)}>Sil</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {silinecek && (
        <ConfirmDialog
          baslik="Kategoriyi sil"
          mesaj={silMesaji(silinecek)}
          onOnay={silOnayli}
          onIptal={() => setSilinecek(null)}
        />
      )}

      <Toast mesaj={bildirim.mesaj} tur={bildirim.tur} onKapat={bildirimKapat} />
    </>
  )
}

export default AdminCategories
