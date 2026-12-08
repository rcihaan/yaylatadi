import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { gorselIsle, gorselSil } from '../utils/gorsel'
import { VARSAYILAN_AYARLAR, ayarOnbellekSifirla } from '../hooks/useSiteSettings'
import { whatsappLink, telLink, mailLink, instagramLink } from '../utils/iletisim'
import ImageUpload from './ImageUpload'
import Toast from './Toast'
import './AdminProducts.css'

const bos = (d) => (d ?? '').trim() || null

function AdminSettings() {
  const { oturum } = useAuth()

  const [ayar, setAyar] = useState(null)
  const [footer, setFooter] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [telefon, setTelefon] = useState('')
  const [eposta, setEposta] = useState('')
  const [instagram, setInstagram] = useState('')
  const [dosya, setDosya] = useState(null)
  const [kaldir, setKaldir] = useState(false)
  const [yukleniyor, setYukleniyor] = useState(true)
  const [kaydediliyor, setKaydediliyor] = useState(false)
  const [hata, setHata] = useState('')
  const [bildirim, setBildirim] = useState({ mesaj: '', tur: 'basari' })

  const bildirimKapat = useCallback(() => setBildirim({ mesaj: '', tur: 'basari' }), [])

  const doldur = (a) => {
    setAyar(a)
    setFooter(a.footer_text ?? '')
    setWhatsapp(a.contact_whatsapp ?? '')
    setTelefon(a.contact_phone ?? '')
    setEposta(a.contact_email ?? '')
    setInstagram(a.contact_instagram ?? '')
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

    if (!footer.trim()) return setHata('Footer yazısı boş olamaz.')
    if (whatsapp.trim() && !whatsappLink(whatsapp)) {
      return setHata('WhatsApp numarası geçerli değil. Örnek: 0532 123 45 67')
    }
    if (telefon.trim() && !telLink(telefon)) {
      return setHata('Telefon numarası geçerli değil.')
    }
    if (eposta.trim() && !mailLink(eposta)) {
      return setHata('E-posta adresi geçerli değil.')
    }
    if (instagram.trim() && !instagramLink(instagram)) {
      return setHata('Instagram bilgisi geçerli değil. Örnek: @yaylatadi')
    }

    setKaydediliyor(true)

    let g
    try {
      g = await gorselIsle('site', ayar.hero_image_url, { dosya, kaldir })
    } catch (err) {
      setKaydediliyor(false)
      return setHata('Fotoğraf yüklenemedi: ' + err.message)
    }

    const veri = {
      footer_text: footer.trim(),
      contact_whatsapp: bos(whatsapp),
      contact_phone: bos(telefon),
      contact_email: bos(eposta),
      contact_instagram: bos(instagram),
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
    ayarOnbellekSifirla()
    doldur(data)
    setBildirim({ mesaj: 'Ayarlar kaydedildi ✓', tur: 'basari' })
  }

  return (
    <>
      <h1 className="admin-baslik">Ayarlar</h1>

      {yukleniyor && <p>Yükleniyor...</p>}

      {!yukleniyor && ayar && (
        <form className="admin-kutu form" onSubmit={kaydet}>
          <h3>Ana sayfa vitrini</h3>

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
          <small>Vitrin görseli boşsa logo gösterilir. Dikey (4:5) fotoğraflar en iyi sonucu verir.</small>

          <h3 style={{ marginTop: '10px' }}>Footer</h3>

          <label>
            Footer yazısı *
            <input value={footer} onChange={(e) => setFooter(e.target.value)} maxLength={120} required />
          </label>

          <h3 style={{ marginTop: '10px' }}>İletişim bilgileri</h3>
          <small>Boş bıraktığın alan sitede görünmez.</small>

          <label>
            WhatsApp numarası
            <input
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              maxLength={30}
              inputMode="tel"
              placeholder="örn. 0532 123 45 67"
            />
            <small>Girilince sitede WhatsApp düğmesi çıkar.</small>
          </label>

          <label>
            Telefon
            <input
              value={telefon}
              onChange={(e) => setTelefon(e.target.value)}
              maxLength={30}
              inputMode="tel"
            />
          </label>

          <label>
            E-posta
            <input
              value={eposta}
              onChange={(e) => setEposta(e.target.value)}
              maxLength={120}
              inputMode="email"
            />
          </label>

          <label>
            Instagram
            <input
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              maxLength={120}
              placeholder="örn. @yaylatadi"
            />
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
