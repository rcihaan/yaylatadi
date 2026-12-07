import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { gorselIsle, gorselSil } from '../utils/gorsel'
import { VARSAYILAN_AYARLAR } from '../hooks/useSiteSettings'
import ImageUpload from './ImageUpload'
import Toast from './Toast'
import './AdminProducts.css'

function AdminSettings() {
  const { oturum } = useAuth()

  const [ayar, setAyar] = useState(null)
  const [baslik, setBaslik] = useState('')
  const [metin, setMetin] = useState('')
  const [footer, setFooter] = useState('')
  const [dosya, setDosya] = useState(null)
  const [kaldir, setKaldir] = useState(false)
  const [yukleniyor, setYukleniyor] = useState(true)
  const [kaydediliyor, setKaydediliyor] = useState(false)
  const [hata, setHata] = useState('')
  const [bildirim, setBildirim] = useState({ mesaj: '', tur: 'basari' })

  const bildirimKapat = useCallback(() => setBildirim({ mesaj: '', tur: 'basari' }), [])

  const doldur = (a) => {
    setAyar(a)
    setBaslik(a.hero_title)
    setMetin(a.hero_text)
    setFooter(a.footer_text)
    setDosya(null)
    setKaldir(false)
  }

  useEffect(() => {
    let iptal = false
    supabase
      .from('site_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data, error }) => {
        if (iptal) return
        if (error) setHata('Ayarlar yüklenemedi: ' + error.message)
        else doldur(data ?? { ...VARSAYILAN_AYARLAR })
        setYukleniyor(false)
      })
    return () => {
      iptal = true
    }
  }, [])

  const kaydet = async (e) => {
    e.preventDefault()
    setHata('')

    if (!baslik.trim()) return setHata('Vitrin başlığı boş olamaz.')
    if (!metin.trim()) return setHata('Vitrin açıklaması boş olamaz.')
    if (!footer.trim()) return setHata('Footer yazısı boş olamaz.')

    setKaydediliyor(true)

    let g
    try {
      g = await gorselIsle('site', ayar.hero_image_url, { dosya, kaldir })
    } catch (err) {
      setKaydediliyor(false)
      return setHata('Fotoğraf yüklenemedi: ' + err.message)
    }

    const veri = {
      hero_title: baslik.trim(),
      hero_text: metin.trim(),
      footer_text: footer.trim(),
      updated_at: new Date().toISOString(),
    }
    if (g.imageUrl !== undefined) veri.hero_image_url = g.imageUrl

    const { data, error } = await supabase
      .from('site_settings')
      .update(veri)
      .eq('id', 1)
      .select()
      .maybeSingle()

    setKaydediliyor(false)

    if (error || !data) {
      await gorselSil('site', g.yeniYuklenen)
      return setHata(
        'Kaydedilemedi: ' + (error ? error.message : 'ayar satırı bulunamadı ya da yetki yok.')
      )
    }

    await gorselSil('site', g.silinecek)
    doldur(data)
    setBildirim({ mesaj: 'Vitrin ayarları kaydedildi ✓', tur: 'basari' })
  }

  return (
    <>
      <h1 className="admin-baslik">Ayarlar</h1>

      {yukleniyor && <p>Yükleniyor...</p>}

      {!yukleniyor && ayar && (
        <form className="admin-kutu form" onSubmit={kaydet}>
          <h3>Vitrin ve footer</h3>

          <label>
            Vitrin başlığı *
            <input value={baslik} onChange={(e) => setBaslik(e.target.value)} maxLength={80} required />
          </label>

          <label>
            Vitrin açıklaması *
            <textarea rows={3} value={metin} onChange={(e) => setMetin(e.target.value)} maxLength={300} />
          </label>

          <ImageUpload
            mevcutUrl={ayar.hero_image_url}
            dosya={dosya}
            kaldir={kaldir}
            onDosya={(d) => {
              setDosya(d)
              setKaldir(false)
            }}
            onKaldir={() => {
              setDosya(null)
              setKaldir(true)
            }}
            onHata={setHata}
          />
          <small>Vitrin görseli boşsa logo gösterilir.</small>

          <label>
            Footer yazısı *
            <input value={footer} onChange={(e) => setFooter(e.target.value)} maxLength={120} required />
          </label>

          {hata && <p className="login-hata">{hata}</p>}

          <div className="form-butonlar">
            <button type="submit" className="btn btn-ana" disabled={kaydediliyor}>
              {kaydediliyor ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
            <button
              type="button"
              className="btn btn-ikinci"
              disabled={kaydediliyor}
              onClick={() => {
                doldur(ayar)
                setHata('')
              }}
            >
              Değişiklikleri geri al
            </button>
          </div>
        </form>
      )}

      {!yukleniyor && !ayar && hata && <p className="login-hata">{hata}</p>}

      <div className="admin-kutu" style={{ marginTop: '20px' }}>
        <p><strong>Hesap:</strong> {oturum?.user?.email}</p>
        <p style={{ marginTop: '10px' }}>
          <strong>Site adresi (QR kodlarda kullanılan):</strong>{' '}
          {import.meta.env.VITE_SITE_URL || '(ayarlanmamış)'}
        </p>
      </div>

      <Toast mesaj={bildirim.mesaj} tur={bildirim.tur} onKapat={bildirimKapat} />
    </>
  )
}

export default AdminSettings
