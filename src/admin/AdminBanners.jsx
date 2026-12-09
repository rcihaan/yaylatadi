import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { gorselIsle, gorselSil } from '../utils/gorsel'
import { bannerOnbellekSifirla } from '../hooks/useBanners'
import BannerForm from './BannerForm'
import ConfirmDialog from './ConfirmDialog'
import Toast from './Toast'
import './AdminProducts.css'
import './AdminMessages.css'

const YERLER = { hero: 'Ana slider', duo: 'İkili kampanya' }

function AdminBanners() {
  const [bannerlar, setBannerlar] = useState([])
  const [sekme, setSekme] = useState('hero')
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState('')
  const [bildirim, setBildirim] = useState({ mesaj: '', tur: 'basari' })
  const [form, setForm] = useState(null) // null = kapalı, 'yeni' = ekleme, {banner} = düzenleme
  const [kaydediliyor, setKaydediliyor] = useState(false)
  const [formHata, setFormHata] = useState('')
  const [yenile, setYenile] = useState(0)
  const [silinecek, setSilinecek] = useState(null)

  const bildir = (mesaj, tur = 'basari') => setBildirim({ mesaj, tur })
  const bildirimKapat = useCallback(() => setBildirim({ mesaj: '', tur: 'basari' }), [])

  useEffect(() => {
    let iptal = false
    supabase
      .from('banners')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (iptal) return
        if (error) setHata(error.message)
        else {
          setHata('')
          setBannerlar(data)
        }
        setYukleniyor(false)
      })
    return () => {
      iptal = true
    }
  }, [yenile])

  const liste = bannerlar.filter((b) => b.placement === sekme)
  const sonSira = (yer) =>
    bannerlar.filter((b) => b.placement === yer).reduce((m, b) => Math.max(m, b.sort_order ?? 0), -1) + 1

  const kaydet = async (veri, masa, mobil) => {
    setKaydediliyor(true)
    setFormHata('')

    const eski = form === 'yeni' ? null : form.banner

    let g1
    let g2
    try {
      g1 = await gorselIsle('site', eski?.image_url ?? null, masa)
    } catch (e) {
      setKaydediliyor(false)
      return setFormHata('Görsel yüklenemedi: ' + e.message)
    }
    try {
      g2 = await gorselIsle('site', eski?.mobile_image_url ?? null, mobil)
    } catch (e) {
      await gorselSil('site', g1.yeniYuklenen)
      setKaydediliyor(false)
      return setFormHata('Telefon görseli yüklenemedi: ' + e.message)
    }

    if (g1.imageUrl !== undefined) veri.image_url = g1.imageUrl
    if (g2.imageUrl !== undefined) veri.mobile_image_url = g2.imageUrl

    let sonuc
    if (form === 'yeni') {
      veri.sort_order = sonSira(veri.placement)
      sonuc = await supabase.from('banners').insert(veri)
    } else {
      // Yer değiştiyse yeni yerin sonuna ekle
      if (veri.placement !== eski.placement) veri.sort_order = sonSira(veri.placement)
      sonuc = await supabase.from('banners').update(veri).eq('id', eski.id)
    }

    setKaydediliyor(false)

    if (sonuc.error) {
      await gorselSil('site', g1.yeniYuklenen)
      await gorselSil('site', g2.yeniYuklenen)
      return setFormHata('Kaydedilemedi: ' + sonuc.error.message)
    }

    await gorselSil('site', g1.silinecek)
    await gorselSil('site', g2.silinecek)

    bannerOnbellekSifirla()
    bildir(form === 'yeni' ? 'Banner eklendi ✓' : 'Banner güncellendi ✓')
    setSekme(veri.placement)
    setForm(null)
    setYenile((n) => n + 1)
  }

  const durumDegistir = async (b) => {
    const { error } = await supabase.from('banners').update({ is_active: !b.is_active }).eq('id', b.id)
    if (error) return bildir('Durum değiştirilemedi: ' + error.message, 'hata')

    bannerOnbellekSifirla()
    setBannerlar((l) => l.map((x) => (x.id === b.id ? { ...x, is_active: !x.is_active } : x)))
    bildir(b.is_active ? 'Banner taslağa alındı (sitede gizli)' : 'Banner yayına alındı')
  }

  const tasi = async (id, yon) => {
    const i = liste.findIndex((b) => b.id === id)
    const j = i + yon
    if (i < 0 || j < 0 || j >= liste.length) return

    const yeni = [...liste]
    const gecici = yeni[i]
    yeni[i] = yeni[j]
    yeni[j] = gecici

    const degisenler = yeni.map((b, n) => ({ b, n })).filter(({ b, n }) => b.sort_order !== n)

    const sonuclar = await Promise.all(
      degisenler.map(({ b, n }) => supabase.from('banners').update({ sort_order: n }).eq('id', b.id))
    )
    const sorun = sonuclar.find((s) => s.error)
    if (sorun) return bildir('Sıra değiştirilemedi: ' + sorun.error.message, 'hata')

    bannerOnbellekSifirla()
    const yeniSira = Object.fromEntries(yeni.map((b, n) => [b.id, n]))
    setBannerlar((l) => l.map((b) => (b.id in yeniSira ? { ...b, sort_order: yeniSira[b.id] } : b)))
  }

  const silOnayli = async () => {
    const b = silinecek
    setSilinecek(null)

    const { error } = await supabase.from('banners').delete().eq('id', b.id)
    if (error) return bildir('Silinemedi: ' + error.message, 'hata')

    await gorselSil('site', b.image_url)
    await gorselSil('site', b.mobile_image_url)

    bannerOnbellekSifirla()
    bildir('Banner silindi ✓')
    setYenile((n) => n + 1)
  }

  if (form) {
    return (
      <>
        <h1 className="admin-baslik">Bannerlar</h1>
        <BannerForm
          key={form === 'yeni' ? 'yeni' : form.banner.id}
          banner={form === 'yeni' ? null : form.banner}
          varsayilanYer={sekme}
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

  const aktifDuo = bannerlar.filter((b) => b.placement === 'duo' && b.is_active).length

  return (
    <>
      <div className="admin-ust">
        <h1 className="admin-baslik">Bannerlar</h1>
        <button className="btn btn-ana" style={{ cursor: 'pointer' }} onClick={() => setForm('yeni')}>
          + Yeni banner
        </button>
      </div>

      {hata && <p className="login-hata" style={{ marginBottom: '14px' }}>{hata}</p>}

      <div className="mesaj-araclar">
        {Object.entries(YERLER).map(([anahtar, ad]) => (
          <button
            key={anahtar}
            className={`filtre-btn ${sekme === anahtar ? 'secili' : ''}`}
            onClick={() => setSekme(anahtar)}
          >
            {ad} ({bannerlar.filter((b) => b.placement === anahtar).length})
          </button>
        ))}
      </div>

      <p className="sonuc-bilgi">
        {sekme === 'hero'
          ? 'Yayındaki bannerlar ana sayfanın en üstünde bu sırayla kayar. Hiç banner yoksa şimdiki vitrin görünür.'
          : 'Ana sayfada kategori şeridinin altında yan yana görünür. Yayındaki ilk 2 banner gösterilir.'}
      </p>
      {sekme === 'duo' && aktifDuo > 2 && (
        <p className="login-hata" style={{ marginBottom: '14px' }}>
          Yayında {aktifDuo} banner var, sitede yalnızca ilk 2'si görünür. Fazlasını taslağa al ya da sırala.
        </p>
      )}

      {yukleniyor && <p>Yükleniyor...</p>}
      {!yukleniyor && liste.length === 0 && (
        <div className="admin-kutu">
          <p>Bu bölümde henüz banner yok. "+ Yeni banner" düğmesiyle ekle.</p>
        </div>
      )}

      {liste.length > 0 && (
        <div className="tablo-kap">
          <table className="tablo">
            <thead>
              <tr>
                <th>Sıra</th>
                <th>Görsel</th>
                <th>Banner</th>
                <th>Durum</th>
                <th>İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {liste.map((b, i) => (
                <tr key={b.id} className={b.is_active ? '' : 'pasif-satir'}>
                  <td>
                    <div className="sira-hucre">
                      <button
                        className="sira-btn"
                        onClick={() => tasi(b.id, -1)}
                        disabled={i === 0}
                        aria-label="Yukarı taşı"
                      >
                        ▲
                      </button>
                      <button
                        className="sira-btn"
                        onClick={() => tasi(b.id, 1)}
                        disabled={i === liste.length - 1}
                        aria-label="Aşağı taşı"
                      >
                        ▼
                      </button>
                    </div>
                  </td>
                  <td>
                    <div className="kucuk-gorsel">
                      {b.image_url ? <img src={b.image_url} alt="" /> : <span>Yok</span>}
                    </div>
                  </td>
                  <td>
                    <strong>{b.title}</strong>
                    <br />
                    <small>{b.link_url || 'Bağlantı yok'}</small>
                  </td>
                  <td>
                    <button
                      className={`durum ${b.is_active ? 'aktif' : 'pasif'}`}
                      onClick={() => durumDegistir(b)}
                      title="Durumu değiştirmek için tıkla"
                    >
                      {b.is_active ? 'Yayında' : 'Taslak'}
                    </button>
                  </td>
                  <td>
                    <div className="islemler">
                      <button onClick={() => setForm({ banner: b })}>Düzenle</button>
                      <button className="tehlike" onClick={() => setSilinecek(b)}>Sil</button>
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
          baslik="Banner'ı sil"
          mesaj={`"${silinecek.title}" kalıcı olarak silinecek. Bu işlem geri alınamaz.\n\nSilmek yerine sitede gizlemek istiyorsan "Taslak" yapabilirsin.`}
          onOnay={silOnayli}
          onIptal={() => setSilinecek(null)}
        />
      )}

      <Toast mesaj={bildirim.mesaj} tur={bildirim.tur} onKapat={bildirimKapat} />
    </>
  )
}

export default AdminBanners
