import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { gorselIsle, gorselSil, gorselYukle } from '../utils/gorsel'
import ProductForm from './ProductForm'
import ConfirmDialog from './ConfirmDialog'
import Toast from './Toast'
import './AdminProducts.css'
import './ProductAdmin.css'

const tl = (n) =>
  Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺'

// Ürün seçeneklerini (250 ml / 500 ml...) formdaki listeyle eşitler.
// Sıra önemli: aynı anda iki varsayılan olamayacağı için (tekil indeks) önce eski
// varsayılan kaldırılır, sonra güncellemeler ve yeni kayıtlar yazılır.
// products.price veritabanındaki tetikleyiciyle varsayılan seçeneğin fiyatına eşitlenir.
async function secenekleriKaydet(urunId, eskiler, yeniler) {
  const kalanIdler = new Set(yeniler.filter((s) => s.id).map((s) => s.id))
  const silinecek = eskiler.filter((e) => !kalanIdler.has(e.id)).map((e) => e.id)

  if (silinecek.length > 0) {
    const { error } = await supabase.from('product_variants').delete().in('id', silinecek)
    if (error) return error.message
  }

  // Varsayılanlığı kaldırılacak eski kayıtlar
  const varsayilanBirakan = yeniler.filter(
    (s) => s.id && !s.is_default && eskiler.find((e) => e.id === s.id)?.is_default
  )
  for (const s of varsayilanBirakan) {
    const { error } = await supabase.from('product_variants').update({ is_default: false }).eq('id', s.id)
    if (error) return error.message
  }

  // Önce varsayılan olmayanlar (mevcutlar, sonra yeniler), en son varsayılan yazılır
  const puan = (s) => (s.is_default ? 2 : 0) + (s.id ? 0 : 1)
  const sirali = [...yeniler].sort((a, b) => puan(a) - puan(b))
  for (const s of sirali) {
    const veri = {
      label: s.label,
      price: s.price,
      in_stock: s.in_stock,
      is_default: s.is_default,
      sort_order: s.sort_order,
    }
    const { error } = s.id
      ? await supabase.from('product_variants').update(veri).eq('id', s.id)
      : await supabase.from('product_variants').insert({ ...veri, product_id: urunId })
    if (error) {
      return error.code === '23505'
        ? `"${s.label}" etiketi bu üründe birden fazla kez kullanılmış olabilir.`
        : error.message
    }
  }
  return ''
}

function AdminProducts() {
  const [urunler, setUrunler] = useState([])
  const [galeriler, setGaleriler] = useState({}) // { urunId: [ {id, image_url, sort_order} ] }
  const [kategoriler, setKategoriler] = useState([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')
  const [bildirim, setBildirim] = useState({ mesaj: '', tur: 'basari' })
  const [arama, setArama] = useState('')
  const [durum, setDurum] = useState('hepsi')
  const [kategori, setKategori] = useState('')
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
          .select('*, categories(name), product_variants(id, label, price, in_stock, is_default, sort_order)')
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
        setUrunler(
          u.data.map((x) => ({
            ...x,
            product_variants: [...(x.product_variants ?? [])].sort((a, b) => a.sort_order - b.sort_order),
          }))
        )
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

  const kaydet = async (veri, gorsel, galeri, secenekler) => {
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

    // Seçenekler
    const eskiSecenekler = form === 'yeni' ? [] : form.urun.product_variants ?? []
    const secenekHata = await secenekleriKaydet(urunId, eskiSecenekler, secenekler)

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

    if (secenekHata) {
      bildir('Ürün kaydedildi ama seçenekler kaydedilemedi: ' + secenekHata + ' Ürünü düzenleyip tekrar dene.', 'hata')
    } else if (galeriHata) {
      bildir(
        'Ürün kaydedildi ama bazı ek fotoğraflar işlenemedi: ' + galeriHata + '. Ürünü düzenleyip tekrar dene.',
        'hata'
      )
    } else {
      bildir(form === 'yeni' ? 'Ürün eklendi ✓' : 'Ürün güncellendi ✓')
    }
  }

  // Listeden tek tıkla değiştirilen alanlar (yayında, stok, öne çıkan, çok tercih edilen)
  const alanDegistir = async (urun, alan, acikMesaj, kapaliMesaj) => {
    const yeni = !urun[alan]
    const { error } = await supabase.from('products').update({ [alan]: yeni }).eq('id', urun.id)
    if (error) return bildir('Değiştirilemedi: ' + error.message, 'hata')

    setUrunler((liste) => liste.map((u) => (u.id === urun.id ? { ...u, [alan]: yeni } : u)))
    bildir(yeni ? acikMesaj : kapaliMesaj)
  }

  const tasi = async (id, yon) => {
    const i = urunler.findIndex((u) => u.id === id)
    const j = i + yon
    if (i < 0 || j < 0 || j >= urunler.length) return

    const yeni = [...urunler]
    const gecici = yeni[i]
    yeni[i] = yeni[j]
    yeni[j] = gecici

    const degisenler = yeni.map((u, n) => ({ u, n })).filter(({ u, n }) => u.sort_order !== n)

    const sonuclar = await Promise.all(
      degisenler.map(({ u, n }) => supabase.from('products').update({ sort_order: n }).eq('id', u.id))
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

  const aramaMetni = arama.trim().toLocaleLowerCase('tr-TR')
  const filtreVar = aramaMetni !== '' || durum !== 'hepsi' || kategori !== ''

  const sayac = {
    hepsi: urunler.length,
    yayinda: urunler.filter((u) => u.is_active).length,
    taslak: urunler.filter((u) => !u.is_active).length,
    tukenen: urunler.filter((u) => u.is_sellable && !u.in_stock).length,
  }

  const gorunen = urunler.filter((u) => {
    if (durum === 'yayinda' && !u.is_active) return false
    if (durum === 'taslak' && u.is_active) return false
    if (durum === 'tukenen' && !(u.is_sellable && !u.in_stock)) return false
    if (kategori === 'yok' && u.category_id) return false
    if (kategori && kategori !== 'yok' && u.category_id !== kategori) return false
    if (!aramaMetni) return true
    return (
      u.name.toLocaleLowerCase('tr-TR').includes(aramaMetni) ||
      u.slug.includes(aramaMetni) ||
      (u.categories?.name ?? '').toLocaleLowerCase('tr-TR').includes(aramaMetni)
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

      <div className="u-araclar">
        <input
          className="arama"
          placeholder="Ürün, adres veya kategori ara..."
          value={arama}
          onChange={(e) => setArama(e.target.value)}
        />
        <select value={durum} onChange={(e) => setDurum(e.target.value)} aria-label="Durum">
          <option value="hepsi">Tümü ({sayac.hepsi})</option>
          <option value="yayinda">Yayında ({sayac.yayinda})</option>
          <option value="taslak">Taslak ({sayac.taslak})</option>
          <option value="tukenen">Tükenen ({sayac.tukenen})</option>
        </select>
        <select value={kategori} onChange={(e) => setKategori(e.target.value)} aria-label="Kategori">
          <option value="">Tüm kategoriler</option>
          <option value="yok">Kategorisiz</option>
          {kategoriler.map((k) => (
            <option key={k.id} value={k.id}>
              {k.name}
            </option>
          ))}
        </select>
      </div>

      {filtreVar && (
        <p className="sonuc-bilgi">
          {gorunen.length} ürün gösteriliyor. Sıralamayı (▲ ▼) değiştirmek için filtreleri temizle.{' '}
          <button
            type="button"
            className="filtre-temizle"
            onClick={() => {
              setArama('')
              setDurum('hepsi')
              setKategori('')
            }}
          >
            Filtreleri temizle
          </button>
        </p>
      )}

      {yukleniyor && <p>Yükleniyor...</p>}
      {!yukleniyor && urunler.length === 0 && (
        <div className="admin-kutu">
          <p>Henüz ürün yok. "+ Yeni ürün" düğmesiyle ilk ürünü ekle.</p>
        </div>
      )}
      {!yukleniyor && urunler.length > 0 && gorunen.length === 0 && <p>Filtrelere uygun ürün yok.</p>}

      {gorunen.length > 0 && (
        <ul className="u-liste">
          {gorunen.map((u) => {
            const i = urunler.findIndex((x) => x.id === u.id)
            return (
              <li key={u.id} className={`u-satir ${u.is_active ? '' : 'taslak'}`}>
                <div className="u-sira">
                  <button
                    className="sira-btn"
                    onClick={() => tasi(u.id, -1)}
                    disabled={filtreVar || i === 0}
                    aria-label="Yukarı taşı"
                  >
                    ▲
                  </button>
                  <button
                    className="sira-btn"
                    onClick={() => tasi(u.id, 1)}
                    disabled={filtreVar || i === urunler.length - 1}
                    aria-label="Aşağı taşı"
                  >
                    ▼
                  </button>
                </div>

                <div className="kucuk-gorsel u-gorsel">
                  {u.image_url ? <img src={u.image_url} alt="" /> : <span>Yok</span>}
                </div>

                <div className="u-bilgi">
                  <strong>{u.name}</strong>
                  <small>/urunler/{u.slug}</small>
                  <span className="u-meta">
                    {u.categories?.name ?? 'Kategorisiz'}
                    {' · '}
                    {u.price !== null && u.price !== undefined ? tl(u.price) : 'Fiyat yok'}
                    {u.product_variants?.length > 0 && (
                      <span title="Fiyat varsayılan seçeneğin fiyatıdır">
                        {' '}
                        ({u.product_variants.find((v) => v.is_default)?.label ?? 'varsayılan'}, {u.product_variants.length} seçenek)
                      </span>
                    )}
                    {u.is_sellable && <span className="u-satista"> · Satışa açık</span>}
                  </span>

                  <div className="u-chipler">
                    <button
                      type="button"
                      className={`u-chip ${u.is_active ? 'acik' : ''}`}
                      onClick={() =>
                        alanDegistir(u, 'is_active', 'Ürün yayına alındı', 'Ürün taslağa alındı (sitede gizli)')
                      }
                      title="Yayında / taslak"
                    >
                      {u.is_active ? 'Yayında' : 'Taslak'}
                    </button>

                    {u.is_sellable && (
                      <button
                        type="button"
                        className={`u-chip ${u.in_stock ? 'acik' : 'kirmizi'}`}
                        onClick={() =>
                          alanDegistir(u, 'in_stock', 'Ürün stokta', 'Ürün tükendi olarak işaretlendi')
                        }
                        title="Stokta var / tükendi"
                      >
                        {u.in_stock ? 'Stokta' : 'Tükendi'}
                      </button>
                    )}

                    <button
                      type="button"
                      className={`u-chip ${u.is_popular ? 'acik vurgu' : ''}`}
                      onClick={() =>
                        alanDegistir(
                          u,
                          'is_popular',
                          'Çok tercih edilen bölümüne eklendi',
                          'Çok tercih edilen bölümünden çıkarıldı'
                        )
                      }
                      title="Ana sayfadaki çok tercih edilen bölümü"
                    >
                      {u.is_popular ? '★' : '☆'} Çok tercih edilen
                    </button>
                    <button
                      type="button"
                      className={`u-chip ${u.is_new ? 'acik vurgu' : ''}`}
                      onClick={() =>
                        alanDegistir(u, 'is_new', 'Yeni gelenler bölümüne eklendi', 'Yeni gelenler bölümünden çıkarıldı')
                      }
                      title="Ana sayfadaki yeni gelenler bölümü"
                    >
                      {u.is_new ? '★' : '☆'} Yeni
                    </button>
                  </div>
                </div>

                <div className="u-islem islemler">
                  <button onClick={() => setForm({ urun: u })}>Düzenle</button>
                  <button className="tehlike" onClick={() => setSilinecek(u)}>Sil</button>
                </div>
              </li>
            )
          })}
        </ul>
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
