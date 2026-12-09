import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { gorselIsle, gorselSil } from '../utils/gorsel'
import { VARSAYILAN_AYARLAR, ayarOnbellekSifirla } from '../hooks/useSiteSettings'
import { whatsappLink, telLink, mailLink, instagramLink } from '../utils/iletisim'
import ImageUpload from './ImageUpload'
import Toast from './Toast'
import './AdminProducts.css'
import { yoneticiApi } from '../utils/yoneticiApi'

const bos = (d) => (d ?? '').trim() || null

function AdminSettings() {
  const { oturum } = useAuth()

  const [ayar, setAyar] = useState(null)
  const [footer, setFooter] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [telefon, setTelefon] = useState('')
  const [eposta, setEposta] = useState('')
  const [instagram, setInstagram] = useState('')
  const [magaza, setMagaza] = useState(false)
  const [kargo, setKargo] = useState('')
  const [ucretsizEsik, setUcretsizEsik] = useState('')
  const [dosya, setDosya] = useState(null)
  const [kaldir, setKaldir] = useState(false)
  const [yukleniyor, setYukleniyor] = useState(true)
  const [kaydediliyor, setKaydediliyor] = useState(false)
  const [hata, setHata] = useState('')
  const [bildirim, setBildirim] = useState({ mesaj: '', tur: 'basari' })

  const bildirimKapat = useCallback(() => setBildirim({ mesaj: '', tur: 'basari' }), [])
    const testEposta = async () => {
    try {
      await yoneticiApi('/api/eposta-test')
      setBildirim({ mesaj: 'Test e-postası gönderildi ✓ Gelen kutunu kontrol et.', tur: 'basari' })
    } catch (e) {
      setBildirim({ mesaj: 'Gönderilemedi: ' + e.message, tur: 'hata' })
    }
  }

  const doldur = (a) => {
    setAyar(a)
    setFooter(a.footer_text ?? '')
    setWhatsapp(a.contact_whatsapp ?? '')
    setTelefon(a.contact_phone ?? '')
    setEposta(a.contact_email ?? '')
    setInstagram(a.contact_instagram ?? '')
    setMagaza(!!a.shop_enabled)
    setKargo(a.shipping_fee ?? '')
    setUcretsizEsik(a.free_shipping_threshold ?? '')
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

    const kargoSayi = Number(String(kargo).replace(',', '.') || 0)
    if (Number.isNaN(kargoSayi) || kargoSayi < 0) {
      return setHata('Kargo ücreti geçerli bir sayı olmalı.')
    }

    let esikSayi = null
    if (String(ucretsizEsik).trim() !== '') {
      esikSayi = Number(String(ucretsizEsik).replace(',', '.'))
      if (Number.isNaN(esikSayi) || esikSayi <= 0) {
        return setHata('Ücretsiz kargo tutarı geçerli bir sayı olmalı.')
      }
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
      shop_enabled: magaza,
      shipping_fee: kargoSayi,
      free_shipping_threshold: esikSayi,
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

          <h3 style={{ marginTop: '10px' }}>Satış ayarları</h3>

          <div className="form-secenekler">
            <label className="onay">
              <input type="checkbox" checked={magaza} onChange={(e) => setMagaza(e.target.checked)} />
              Online satışı aç
            </label>
          </div>
          <small>
            Kapalıyken sitede satışa ait hiçbir şey görünmez. Hukuki hazırlıklar ve ödeme testleri
            bitmeden açma.
          </small>

          <label>
            Kargo ücreti (₺, KDV dahil)
            <input
              value={kargo}
              onChange={(e) => setKargo(e.target.value)}
              inputMode="decimal"
              placeholder="örn. 60"
            />
          </label>

          <label>
            Ücretsiz kargo tutarı (₺) — boş bırakılırsa her siparişe kargo eklenir
            <input
              value={ucretsizEsik}
              onChange={(e) => setUcretsizEsik(e.target.value)}
              inputMode="decimal"
              placeholder="örn. 750"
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
        <p style={{ marginTop: '14px' }}>
          <button type="button" className="btn btn-ikinci" onClick={testEposta}>
            Test e-postası gönder
          </button>
        </p>
      </div>

      <Toast mesaj={bildirim.mesaj} tur={bildirim.tur} onKapat={bildirimKapat} />
    </>
  )
}

export default AdminSettings
