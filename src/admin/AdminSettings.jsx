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
import { baglantiTuru } from '../utils/baglanti'
import '../pages/Checkout.css'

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
  const [duyuru, setDuyuru] = useState('')
  const [duyuruLink, setDuyuruLink] = useState('')
    const [populerBaslik, setPopulerBaslik] = useState('')
  const [populerMetin, setPopulerMetin] = useState('')
  const [guven, setGuven] = useState([0, 1, 2, 3].map(() => ({ title: '', text: '' })))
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
    setDuyuru(a.announcement_text ?? '')
        setPopulerBaslik(a.popular_title ?? '')
    setPopulerMetin(a.popular_text ?? '')
    const g = Array.isArray(a.trust_items) ? a.trust_items : []
    setGuven([0, 1, 2, 3].map((i) => ({ title: g[i]?.title ?? '', text: g[i]?.text ?? '' })))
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

    if (duyuruLink.trim() && !baglantiTuru(duyuruLink)) {
      return setHata('Duyuru bağlantısı "/" ile başlayan site içi bir adres ya da "https://" ile başlayan bir adres olmalı.')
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
      announcement_text: bos(duyuru),
      announcement_link: bos(duyuruLink),
            popular_title: bos(populerBaslik),
      popular_text: bos(populerMetin),
      trust_items: guven
        .filter((x) => x.title.trim())
        .map((x) => ({ title: x.title.trim(), text: x.text.trim() })),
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

          <h3 style={{ marginTop: '10px' }}>Duyuru bandı</h3>
          <small>Sitenin en üstünde ince turuncu bir şerit olarak görünür. Boşsa görünmez.</small>

          <label>
            Duyuru metni
            <input
              value={duyuru}
              onChange={(e) => setDuyuru(e.target.value)}
              maxLength={160}
              placeholder="örn. Yeni ürünlerimiz kataloğumuzda"
            />
            <small>{duyuru.length}/160. Gerçek olmayan kampanya ya da süre iddiası yazma.</small>
          </label>

          <label>
            Duyuru bağlantısı (isteğe bağlı)
            <input
              value={duyuruLink}
              onChange={(e) => setDuyuruLink(e.target.value)}
              maxLength={300}
              placeholder="örn. /urunler"
            />
          </label>

          <h3 style={{ marginTop: '10px' }}>Çok tercih edilen ürünler bölümü</h3>
          <small>
            Ana sayfadaki kayan ürün bölümünün başlığı. Ürünleri Ürünler sayfasında "★ Ekle" ile
            seçersin. Boşsa varsayılan başlık görünür.
          </small>

          <label>
            Bölüm başlığı
            <input
              value={populerBaslik}
              onChange={(e) => setPopulerBaslik(e.target.value)}
              maxLength={80}
              placeholder="Çok Tercih Edilen Ürünler"
            />
          </label>

          <label>
            Bölüm alt metni (isteğe bağlı)
            <input
              value={populerMetin}
              onChange={(e) => setPopulerMetin(e.target.value)}
              maxLength={200}
            />
          </label>

          <h3 style={{ marginTop: '10px' }}>Güven bandı</h3>
          <small>
            Ana sayfada en fazla 4 kutu olarak görünür. Yalnızca online satış açıkken gösterilir.
            Yalnızca doğrulanabilir bilgi yaz (kargo süresi, iade koşulu gibi). Boş bıraktığın kutu
            görünmez.
          </small>

          {guven.map((g, i) => (
            <div className="odeme-cift" key={i}>
              <label>
                {i + 1}. başlık
                <input
                  value={g.title}
                  onChange={(e) =>
                    setGuven((l) => l.map((x, n) => (n === i ? { ...x, title: e.target.value } : x)))
                  }
                  maxLength={40}
                />
              </label>
              <label>
                {i + 1}. açıklama
                <input
                  value={g.text}
                  onChange={(e) =>
                    setGuven((l) => l.map((x, n) => (n === i ? { ...x, text: e.target.value } : x)))
                  }
                  maxLength={90}
                />
              </label>
            </div>
          ))}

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
