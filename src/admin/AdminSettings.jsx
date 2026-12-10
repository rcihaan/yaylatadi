import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { gorselIsle, gorselSil } from '../utils/gorsel'
import { VARSAYILAN_AYARLAR, ayarOnbellekSifirla, saticiOku, kvkkOku } from '../hooks/useSiteSettings'
import { whatsappLink, telLink, mailLink, instagramLink } from '../utils/iletisim'
import { yoneticiApi } from '../utils/yoneticiApi'
import ImageUpload from './ImageUpload'
import ConfirmDialog from './ConfirmDialog'
import Toast from './Toast'
import './AdminProducts.css'
import './AdminSettings.css'

const SEKMELER = [
  { id: 'genel', ad: 'Genel' },
  { id: 'iletisim', ad: 'İletişim' },
  { id: 'satis', ad: 'Satış ve kargo' },
  { id: 'vitrin', ad: 'Vitrin' },
  { id: 'yasal', ad: 'Yasal bilgiler' },
  { id: 'eposta', ad: 'E-posta' },
]

const bos = (d) => (d ?? '').trim() || null
const sayiOku = (d) => Number(String(d ?? '').replace(',', '.'))
const SATICI_ALANLARI = [
  ['unvan', 'Ticari unvan (şahıs işletmesiyse ad soyad)', 150],
  ['adres', 'Adres (tebligat ve iade adresi)', 300],
  ['vergiDairesi', 'Vergi dairesi', 80],
  ['vergiNo', 'Vergi numarası', 20],
  ['mersis', 'MERSİS numarası (varsa)', 30],
  ['telefon', 'Telefon', 30],
  ['eposta', 'E-posta', 120],
  ['kargoFirmasi', 'Kargo firması (örn. Yurtiçi Kargo)', 80],
  ['kargoyaVerme', 'Kargoya verme süresi (örn. 1-3 iş günü içinde kargoya verilir)', 160],
  ['iadeKargoNotu', 'İade kargo bedeli notu (isteğe bağlı)', 250],
  ['sonGuncelleme', 'Metinlerin son güncelleme tarihi (örn. 20 Ocak 2027)', 40],
]
const KVKK_ALANLARI = [
  ['unvan', 'Veri sorumlusunun unvanı veya adı soyadı', 150],
  ['adres', 'Adres', 300],
  ['eposta', 'Başvuruların alınacağı e-posta', 120],
  ['sonGuncelleme', 'Son güncelleme tarihi (örn. 15 Ocak 2027)', 40],
]

const BOS_GUVEN = [0, 1, 2, 3].map(() => ({ title: '', text: '' }))

function AdminSettings() {
  const { oturum } = useAuth()

  const [ayar, setAyar] = useState(null)
  const [sekme, setSekme] = useState('genel')

  const [footer, setFooter] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [telefon, setTelefon] = useState('')
  const [eposta, setEposta] = useState('')
  const [instagram, setInstagram] = useState('')
  const [magaza, setMagaza] = useState(false)
  const [kargo, setKargo] = useState('')
  const [esik, setEsik] = useState('')
  const [guven, setGuven] = useState(BOS_GUVEN)
  const [populerBaslik, setPopulerBaslik] = useState('')
  const [populerMetin, setPopulerMetin] = useState('')
  const [satici, setSatici] = useState(() => ({ ...saticiOku(null), iadeDisi: '' }))
  const [kvkk, setKvkk] = useState(() => kvkkOku(null))
  const [dosya, setDosya] = useState(null)
  const [kaldir, setKaldir] = useState(false)

  const [yukleniyor, setYukleniyor] = useState(true)
  const [kaydediliyor, setKaydediliyor] = useState(false)
  const [hata, setHata] = useState('')
  const [onayAc, setOnayAc] = useState(false)
  const [bildirim, setBildirim] = useState({ mesaj: '', tur: 'basari' })

  const bildirimKapat = useCallback(() => setBildirim({ mesaj: '', tur: 'basari' }), [])

  const doldur = (a) => {
    setAyar(a)
    setFooter(a.footer_text ?? '')
    setWhatsapp(a.contact_whatsapp ?? '')
    setTelefon(a.contact_phone ?? '')
    setEposta(a.contact_email ?? '')
    setInstagram(a.contact_instagram ?? '')
    setMagaza(!!a.shop_enabled)
    setKargo(a.shipping_fee ?? '')
    setEsik(a.free_shipping_threshold ?? '')
    const g = Array.isArray(a.trust_items) ? a.trust_items : []
    setGuven([0, 1, 2, 3].map((i) => ({ title: g[i]?.title ?? '', text: g[i]?.text ?? '' })))
    setPopulerBaslik(a.popular_title ?? '')
    setPopulerMetin(a.popular_text ?? '')
    const sb = saticiOku(a)
    setSatici({ ...sb, iadeDisi: sb.iadeDisi.join('\n') })
    setKvkk(kvkkOku(a))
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

  // Hatalı alan hangi sekmedeyse onu döndürür: [sekme, mesaj]
  const dogrula = () => {
    if (!footer.trim()) return ['genel', 'Footer yazısı boş olamaz.']
    if (whatsapp.trim() && !whatsappLink(whatsapp)) {
      return ['iletisim', 'WhatsApp numarası geçerli değil. Örnek: 0532 123 45 67']
    }
    if (telefon.trim() && !telLink(telefon)) return ['iletisim', 'Telefon numarası geçerli değil.']
    if (eposta.trim() && !mailLink(eposta)) return ['iletisim', 'E-posta adresi geçerli değil.']
    if (instagram.trim() && !instagramLink(instagram)) {
      return ['iletisim', 'Instagram bilgisi geçerli değil. Örnek: @yaylatadi']
    }
    const k = String(kargo).trim() === '' ? 0 : sayiOku(kargo)
    if (Number.isNaN(k) || k < 0) return ['satis', 'Kargo ücreti geçerli bir sayı olmalı.']
    if (String(esik).trim() !== '') {
      const e = sayiOku(esik)
      if (Number.isNaN(e) || e <= 0) return ['satis', 'Ücretsiz kargo tutarı geçerli bir sayı olmalı.']
    }
    if (satici.eposta.trim() && !mailLink(satici.eposta)) {
      return ['yasal', 'Satıcı e-posta adresi geçerli değil.']
    }
    if (satici.telefon.trim() && !telLink(satici.telefon)) {
      return ['yasal', 'Satıcı telefon numarası geçerli değil.']
    }
    if (kvkk.eposta.trim() && !mailLink(kvkk.eposta)) {
      return ['yasal', 'KVKK başvuru e-posta adresi geçerli değil.']
    }
    return null
  }

  const kaydet = (e) => {
    e.preventDefault()
    setHata('')

    const sorun = dogrula()
    if (sorun) {
      setSekme(sorun[0])
      return setHata(sorun[1])
    }

    // Online satış ilk kez açılırken onay iste
    if (magaza && !ayar.shop_enabled) {
      const eksik = ['unvan', 'adres', 'vergiNo', 'eposta'].filter((k) => !satici[k].trim())
      if (eksik.length > 0 || !kvkk.unvan.trim() || !kvkk.eposta.trim()) {
        setSekme('yasal')
        return setHata(
          'Online satışı açmadan önce Yasal bilgiler sekmesinde satıcı unvanı, adres, vergi numarası, e-posta ve KVKK bilgilerini doldur.'
        )
      }
      return setOnayAc(true)
    }

    uygula()
  }

  const uygula = async () => {
    setOnayAc(false)
    setKaydediliyor(true)

    let g
    try {
      g = await gorselIsle('site', ayar.hero_image_url, { dosya, kaldir })
    } catch (err) {
      setKaydediliyor(false)
      setSekme('vitrin')
      return setHata('Fotoğraf yüklenemedi: ' + err.message)
    }

    const veri = {
      footer_text: footer.trim(),
      contact_whatsapp: bos(whatsapp),
      contact_phone: bos(telefon),
      contact_email: bos(eposta),
      contact_instagram: bos(instagram),
      shop_enabled: magaza,
      shipping_fee: String(kargo).trim() === '' ? 0 : sayiOku(kargo),
      free_shipping_threshold: String(esik).trim() === '' ? null : sayiOku(esik),
      trust_items: guven
        .filter((x) => x.title.trim())
        .map((x) => ({ title: x.title.trim(), text: x.text.trim() })),
      popular_title: bos(populerBaslik),
      popular_text: bos(populerMetin),
      seller_info: {
        ...Object.fromEntries(SATICI_ALANLARI.map(([k]) => [k, satici[k].trim()])),
        iadeDisi: satici.iadeDisi
          .split('\n')
          .map((x) => x.trim())
          .filter(Boolean)
          .slice(0, 15),
      },
      kvkk_info: Object.fromEntries(KVKK_ALANLARI.map(([k]) => [k, kvkk[k].trim()])),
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

  const testEposta = async () => {
    try {
      await yoneticiApi('/api/eposta-test')
      setBildirim({ mesaj: 'Test e-postası gönderildi ✓ Gelen kutunu kontrol et.', tur: 'basari' })
    } catch (e) {
      setBildirim({ mesaj: 'Gönderilemedi: ' + e.message, tur: 'hata' })
    }
  }

  const saticiKvkkyaKopyala = () =>
    setKvkk((k) => ({
      ...k,
      unvan: satici.unvan,
      adres: satici.adres,
      eposta: satici.eposta,
      sonGuncelleme: satici.sonGuncelleme,
    }))

  const guvenDegistir = (i, alan, deger) =>
    setGuven((l) => l.map((x, n) => (n === i ? { ...x, [alan]: deger } : x)))

  return (
    <>
      <h1 className="admin-baslik">Ayarlar</h1>

      {yukleniyor && <p>Yükleniyor...</p>}
      {!yukleniyor && !ayar && hata && <p className="login-hata">{hata}</p>}

      {!yukleniyor && ayar && (
        <form className="admin-kutu form ayar-form" onSubmit={kaydet}>
          <div className="ayar-sekmeler" role="tablist" aria-label="Ayar bölümleri">
            {SEKMELER.map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={sekme === s.id}
                className={`ayar-sekme ${sekme === s.id ? 'secili' : ''}`}
                onClick={() => setSekme(s.id)}
              >
                {s.ad}
              </button>
            ))}
          </div>

          {sekme === 'genel' && (
            <div className="ayar-icerik">
              <h3>Genel</h3>

              <label>
                Footer yazısı *
                <input value={footer} onChange={(e) => setFooter(e.target.value)} maxLength={120} />
                <small>Sitenin en altında, YaylaTadı adının altında görünür.</small>
              </label>

              <dl className="ayar-bilgi">
                <div>
                  <dt>Hesap</dt>
                  <dd>{oturum?.user?.email}</dd>
                </div>
                <div>
                  <dt>Site adresi (QR kodlarda kullanılan)</dt>
                  <dd>{import.meta.env.VITE_SITE_URL || '(ayarlanmamış)'}</dd>
                </div>
              </dl>
              <small>Site adresi Vercel ortam değişkeninden gelir, buradan değiştirilemez.</small>
            </div>
          )}

          {sekme === 'iletisim' && (
            <div className="ayar-icerik">
              <h3>İletişim bilgileri</h3>
              <small>
                Boş bıraktığın alan sitede görünmez. Dolu olanlar İletişim sayfasında ve sitenin
                altında (footer) gösterilir.
              </small>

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
                <input value={telefon} onChange={(e) => setTelefon(e.target.value)} maxLength={30} inputMode="tel" />
              </label>

              <label>
                E-posta
                <input value={eposta} onChange={(e) => setEposta(e.target.value)} maxLength={120} inputMode="email" />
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
            </div>
          )}

          {sekme === 'satis' && (
            <div className="ayar-icerik">
              <h3>Satış ayarları</h3>

              <label className="onay ayar-onay">
                <input type="checkbox" checked={magaza} onChange={(e) => setMagaza(e.target.checked)} />
                Online satışı aç
              </label>
              <small>
                Kapalıyken sitede satışa ait hiçbir şey görünmez (sepet, "Sepete Ekle", ödeme).
                Açmadan önce satıcı bilgilerinin, yasal sayfaların ve ödeme altyapısının hazır
                olduğundan emin ol.
              </small>

              <div className="ayar-cift">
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
                  Ücretsiz kargo tutarı (₺)
                  <input
                    value={esik}
                    onChange={(e) => setEsik(e.target.value)}
                    inputMode="decimal"
                    placeholder="boşsa hep kargo eklenir"
                  />
                </label>
              </div>

              <h3 className="ayar-ara">Güven bandı</h3>
              <small>
                Ana sayfada en fazla 4 kutu olarak görünür ve yalnızca online satış açıkken
                gösterilir. Yalnızca doğrulanabilir bilgi yaz (kargo süresi, iade koşulu gibi). Boş
                bıraktığın kutu görünmez.
              </small>

              {guven.map((g, i) => (
                <div className="ayar-cift" key={i}>
                  <label>
                    {i + 1}. başlık
                    <input value={g.title} onChange={(e) => guvenDegistir(i, 'title', e.target.value)} maxLength={40} />
                  </label>
                  <label>
                    {i + 1}. açıklama
                    <input value={g.text} onChange={(e) => guvenDegistir(i, 'text', e.target.value)} maxLength={90} />
                  </label>
                </div>
              ))}
            </div>
          )}

          {sekme === 'vitrin' && (
            <div className="ayar-icerik">
              <h3>Vitrin görseli</h3>
              <small>
                Ana sayfada <strong>hiç banner yayında değilken</strong> görünen vitrinin görseli.
                Boşsa logo gösterilir. Dikey (4:5) fotoğraflar en iyi sonucu verir.
              </small>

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

              <h3 className="ayar-ara">Çok tercih edilen ürünler bölümü</h3>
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
                <input value={populerMetin} onChange={(e) => setPopulerMetin(e.target.value)} maxLength={200} />
              </label>
            </div>
          )}

          {sekme === 'yasal' && (
            <div className="ayar-icerik">
              <h3>Satıcı bilgileri</h3>
              <small>
                Bu bilgiler Mesafeli Satış Sözleşmesi, Ön Bilgilendirme Formu ve İade ve Teslimat
                sayfalarında görünür. Yalnızca gerçek ve güncel bilgi yaz. Yasal metinleri yayına
                almadan önce bir avukata gösterman önerilir. Boş bıraktığın alan sayfalarda görünmez.
              </small>

              {SATICI_ALANLARI.map(([anahtar, etiket, uzunluk]) => (
                <label key={anahtar}>
                  {etiket}
                  <input
                    value={satici[anahtar]}
                    onChange={(e) => setSatici((x) => ({ ...x, [anahtar]: e.target.value }))}
                    maxLength={uzunluk}
                  />
                </label>
              ))}

              <label>
                İadesi kabul edilmeyecek ürünler (her satıra bir madde)
                <textarea
                  rows={4}
                  value={satici.iadeDisi}
                  onChange={(e) => setSatici((x) => ({ ...x, iadeDisi: e.target.value }))}
                  placeholder="örn. Ambalajı açılmış gıda ürünleri"
                />
              </label>

              <h3 className="ayar-ara">KVKK veri sorumlusu bilgileri</h3>
              <small>Aydınlatma Metni sayfasında görünür.</small>

              <p>
                <button type="button" className="btn btn-ikinci" onClick={saticiKvkkyaKopyala}>
                  Satıcı bilgilerinden kopyala
                </button>
              </p>

              {KVKK_ALANLARI.map(([anahtar, etiket, uzunluk]) => (
                <label key={anahtar}>
                  {etiket}
                  <input
                    value={kvkk[anahtar]}
                    onChange={(e) => setKvkk((x) => ({ ...x, [anahtar]: e.target.value }))}
                    maxLength={uzunluk}
                  />
                </label>
              ))}
            </div>
          )}

          {sekme === 'eposta' && (
            <div className="ayar-icerik">
              <h3>E-posta bildirimleri</h3>
              <p className="ayar-metin">
                Sipariş e-postaları (örneğin kargoya verildi bildirimi) Resend üzerinden gönderilir.
                Ayarların çalıştığını görmek için kendine bir test e-postası gönderebilirsin.
              </p>
              <p>
                <button type="button" className="btn btn-ikinci" onClick={testEposta}>
                  Test e-postası gönder
                </button>
              </p>
              <small>
                E-posta anahtarları ve adresleri bu sayfadan değil, Vercel → Settings → Environment
                Variables bölümünden yönetilir (RESEND_API_KEY, EPOSTA_GONDEREN, YONETICI_EPOSTA).
                Test e-postası ancak o ayarlar yapıldıysa ve site Vercel'de yayında ise çalışır
                (bilgisayarında <code>npm run dev</code> ile çalışmaz).
              </small>
            </div>
          )}

          {hata && <p className="login-hata">{hata}</p>}

          {sekme !== 'eposta' && (
            <div className="ayar-kaydet">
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
          )}
        </form>
      )}

      {onayAc && (
        <ConfirmDialog
          baslik="Online satış açılsın mı?"
          mesaj={
            'Online satışı açınca sitede sepet, "Sepete Ekle" ve ödeme sayfası görünür olacak.\n\nBunları açmadan önce satıcı bilgilerinin, mesafeli satış sözleşmesinin ve iade koşullarının doldurulduğundan ve ödeme altyapısının hazır olduğundan emin ol.'
          }
          onayMetni="Evet, satışı aç"
          tehlike={false}
          onOnay={uygula}
          onIptal={() => setOnayAc(false)}
        />
      )}

      <Toast mesaj={bildirim.mesaj} tur={bildirim.tur} onKapat={bildirimKapat} />
    </>
  )
}

export default AdminSettings
