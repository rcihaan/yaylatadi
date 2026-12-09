import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { gorselIsle, gorselSil, gorselYukle } from '../utils/gorsel'
import ProductForm from './ProductForm'
import ConfirmDialog from './ConfirmDialog'
import Toast from './Toast'
import './AdminProducts.css'

function AdminProducts() {
  const [urunler, setUrunler] = useState([])
  const [galeriler, setGaleriler] = useState({}) // { urunId: [ {id, image_url, sort_order} ] }
  const [kategoriler, setKategoriler] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')
  const [bildirim, setBildirim] = useState({ mesaj: '', tur: 'basari' })
  const [arama, setArama] = useState('')
  const [form, setForm] = useState(null) // null = kapalı, 'yeni' = ekleme, {urun} = düzenleme
  const [kaydediliyor, setKaydediliyor] = useState(false)
  const [formHata, setFormHata] = useState('')
  const [yenile, setYenile] = useState(0)
  const [silinecek, setSilinecek] = useState(null)

  const bildir = (mesaj, tur = 'basari') => setBildirim({ mesaj, tur })
  const bildirimKapat = useCallback(() => setBildirim({ mesaj: '', tur: 'basari' }), [])

  useEffect(() => {
    let iptal = false

    async function getir() {
      const [u, k, g] = await Promise.all([
        supabase
          .from('products')
          .select('*, categories(name)')
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: false }),
        supabase.from('categories').select('id, name, is_active').order('name'),
        supabase
          .from('product_images')
          .select('id, product_id, image_url, sort_order')
          .order('sort_order', { ascending: true }),
      ])
      if (iptal) return

      const sorun = u.error || k.error || g.error
      if (sorun) {
        setHata(sorun.message)
      } else {
        const harita = {}
        for (const r of g.data) (harita[r.product_id] ||= []).push(r)
        setHata('')
        setUrunler(u.data)
        setKategoriler(k.data)
        setGaleriler(harita)
      }
      setYukleniyor(false)
    }

    getir()
    return () => {
      iptal = true
    }
  }, [yenile])

  const kaydet = async (veri, gorsel, galeri) => {
    setKaydediliyor(true)
    setFormHata('')

    const eskiUrl = form === 'yeni' ? null : form.urun.image_url

    let g
    try {
      g = await gorselIsle('products', eskiUrl, gorsel)
    } catch (e) {
      setKaydediliyor(false)
      return setFormHata('Fotoğraf yüklenemedi: ' + e.message)
    }
    if (g.imageUrl !== undefined) veri.image_url = g.imageUrl

    let sonuc
    let urunId
    if (form === 'yeni') {
      // Yeni ürün sıranın sonuna eklenir
      veri.sort_order = urunler.reduce((m, u) => Math.max(m, u.sort_order ?? 0), -1) + 1
      sonuc = await supabase.from('products').insert(veri).select('id').single()
      urunId = sonuc.data?.id
    } else {
      // Slug düzenlemede asla değiştirilmez
      const { slug, ...guncellenecek } = veri
      void slug
      sonuc = await supabase.from('products').update(guncellenecek).eq('id', form.urun.id)
      urunId = form.urun.id
    }

    if (sonuc.error) {
      setKaydediliyor(false)
      await gorselSil('products', g.yeniYuklenen)
      if (sonuc.error.code === '23505') {
        setFormHata('Bu ürün adresi (slug) zaten kullanılıyor. Lütfen farklı bir adres yaz.')
      } else {
        setFormHata('Kaydedilemedi: ' + sonuc.error.message)
      }
      return
    }

    await gorselSil('products', g.silinecek)

    // Galeri: önce silinenler, sonra yeni fotoğraflar
    let galeriHata = ''
    const mevcutAdet = (galeriler[urunId] ?? []).length

    if (galeri.silinecekler.length > 0) {
      const ids = galeri.silinecekler.map((x) => x.id)
      const { error } = await supabase.from('product_images').delete().in('id', ids)
      if (error) {
        galeriHata = error.message
      } else {
        for (const x of galeri.silinecekler) await gorselSil('products', x.image_url)
      }
    }

    const kalanAdet = mevcutAdet - galeri.silinecekler.length
    for (let i = 0; i < galeri.yeniler.length; i++) {
      try {
        const url = await gorselYukle('products', galeri.yeniler[i])
        const { error } = await supabase
          .from('product_images')
          .insert({ product_id: urunId, image_url: url, sort_order: kalanAdet + i })
        if (error) {
          await gorselSil('products', url)
          throw error
        }
      } catch (e) {
        galeriHata = e.message
        break
      }
    }

    setKaydediliyor(false)
    setForm(null)
    setYenile((n) => n + 1)

    if (galeriHata) {
      bildir(
        'Ürün kaydedildi ama bazı ek fotoğraflar işlenemedi: ' + galeriHata + '. Ürünü düzenleyip tekrar dene.',
        'hata'
      )
    } else {
      bildir(form === 'yeni' ? 'Ürün eklendi ✓' : 'Ürün güncellendi ✓')
    }
  }

  const durumDegistir = async (urun) => {
    const { error } = await supabase
      .from('products')
      .update({ is_active: !urun.is_active })
      .eq('id', urun.id)

    if (error) return bildir('Durum değiştirilemedi: ' + error.message, 'hata')
    setUrunler((liste) =>
      liste.map((u) => (u.id === urun.id ? { ...u, is_active: !u.is_active } : u))
    )
    bildir(urun.is_active ? 'Ürün taslağa alındı (sitede gizli)' : 'Ürün yayına alındı')
  }
  const populerDegistir = async (urun) => {
    const { error } = await supabase
      .from('products')
      .update({ is_popular: !urun.is_popular })
      .eq('id', urun.id)

    if (error) return bildir('Değiştirilemedi: ' + error.message, 'hata')
    setUrunler((liste) =>
      liste.map((u) => (u.id === urun.id ? { ...u, is_popular: !u.is_popular } : u))
    )
    bildir(urun.is_popular ? 'Ürün bölümden çıkarıldı' : 'Ürün bölüme eklendi ✓')
  }
  const tasi = async (id, yon) => {
    const i = urunler.findIndex((u) => u.id === id)
    const j = i + yon
    if (i < 0 || j < 0 || j >= urunler.length) return

    const yeni = [...urunler]
    const gecici = yeni[i]
    yeni[i] = yeni[j]
    yeni[j] = gecici

    const degisenler = yeni
      .map((u, n) => ({ u, n }))
      .filter(({ u, n }) => u.sort_order !== n)

    const sonuclar = await Promise.all(
      degisenler.map(({ u, n }) =>
        supabase.from('products').update({ sort_order: n }).eq('id', u.id)
      )
    )
    const sorun = sonuclar.find((s) => s.error)
    if (sorun) return bildir('Sıra değiştirilemedi: ' + sorun.error.message, 'hata')

    setUrunler(yeni.map((u, n) => ({ ...u, sort_order: n })))
  }

  const silOnayli = async () => {
    const urun = silinecek
    setSilinecek(null)

    const { error } = await supabase.from('products').delete().eq('id', urun.id)
    if (error) return bildir('Silinemedi: ' + error.message, 'hata')

    // Veritabanı kayıtları silindi, dosyaları da temizle
    await gorselSil('products', urun.image_url)
    for (const x of galeriler[urun.id] ?? []) await gorselSil('products', x.image_url)

    bildir('Ürün silindi ✓')
    setYenile((n) => n + 1)
  }

  const aramaVar = arama.trim() !== ''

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
          galeri={form === 'yeni' ? [] : galeriler[form.urun.id] ?? []}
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

      {hata && <p className="login-hata" style={{ marginBottom: '14px' }}>{hata}</p>}

      <input
        className="arama"
        placeholder="Ürün, adres veya kategori ara..."
        value={arama}
        onChange={(e) => setArama(e.target.value)}
      />
      {aramaVar && (
        <p className="sonuc-bilgi">Sıralamayı değiştirmek için aramayı temizle.</p>
      )}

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
                <th>Sıra</th>
                <th>Görsel</th>
                <th>Ürün</th>
                <th>Kategori</th>
                <th>Fiyat</th>
                <th>Durum</th>
                <th>İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {gorunen.map((u) => {
                const i = urunler.findIndex((x) => x.id === u.id)
                return (
                  <tr key={u.id} className={u.is_active ? '' : 'pasif-satir'}>
                    <td>
                      <div className="sira-hucre">
                        <button
                          className="sira-btn"
                          onClick={() => tasi(u.id, -1)}
                          disabled={aramaVar || i === 0}
                          aria-label="Yukarı taşı"
                        >
                          ▲
                        </button>
                        <button
                          className="sira-btn"
                          onClick={() => tasi(u.id, 1)}
                          disabled={aramaVar || i === urunler.length - 1}
                          aria-label="Aşağı taşı"
                        >
                          ▼
                        </button>
                      </div>
                    </td>
                    <td>
                      <div className="kucuk-gorsel">
                        {u.image_url ? <img src={u.image_url} alt="" /> : <span>Yok</span>}
                      </div>
                    </td>
                    <td>
                      <strong>{u.name}</strong>
                      {u.is_featured && <span className="etiket">Öne çıkan</span>}
                      {u.is_popular && <span className="etiket">Çok tercih edilen</span>}
                      {u.is_sellable && (
                        <span className="etiket">{u.in_stock ? 'Satışta' : 'Tükendi'}</span>
                      )}
                      <br />
                      <small>/urunler/{u.slug}</small>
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
                        {u.is_active ? 'Yayında' : 'Taslak'}
                      </button>
                    </td>
                    <td>
                      <div className="islemler">
                        <button onClick={() => populerDegistir(u)}>
                          {u.is_popular ? '★ Çıkar' : '☆ Ekle'}
                        </button>
                        <button onClick={() => setForm({ urun: u })}>Düzenle</button>
                        <button className="tehlike" onClick={() => setSilinecek(u)}>Sil</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {silinecek && (
        <ConfirmDialog
          baslik="Ürünü sil"
          mesaj={`"${silinecek.name}" kalıcı olarak silinecek.\n\nBu işlem geri alınamaz ve bu ürünün QR kodu çalışmaz hale gelir.\n\nÜrünü silmek yerine sitede gizlemek istiyorsan "Taslak" yapabilirsin.`}
          onOnay={silOnayli}
          onIptal={() => setSilinecek(null)}
        />
      )}

      <Toast mesaj={bildirim.mesaj} tur={bildirim.tur} onKapat={bildirimKapat} />
    </>
  )
}

export default AdminProducts
