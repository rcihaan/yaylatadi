import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { gorselIsle, gorselSil } from '../utils/gorsel'
import { ayarOnbellekSifirla } from '../hooks/useSiteSettings'
import { baglantiTuru } from '../utils/baglanti'
import ImageUpload from './ImageUpload'
import Toast from './Toast'
import './AdminProducts.css'
import './ProductAdmin.css'
import './AdminHome.css'

const SEKMELER = [
  { id: 'duyuru', ad: 'Duyurular' },
  { id: 'neden', ad: 'Neden YaylaTadı' },
  { id: 'kesfet', ad: 'Keşfet' },
  { id: 'nasil', ad: 'Nasıl kullanılır' },
  { id: 'sss', ad: 'SSS' },
  { id: 'hikaye', ad: 'Hikâye' },
]

const bos = (d) => (d ?? '').trim() || null
const BOS_OGELER = [0, 1, 2, 3].map(() => ({ title: '', text: '' }))
const BOS_ADIMLAR = [0, 1, 2, 3].map(() => ({ title: '', text: '' }))
const BOS_SSS = [0, 1, 2, 3, 4, 5, 6, 7].map(() => ({ q: '', a: '' }))
const BOS_DUYURULAR = [0, 1, 2].map(() => ({ text: '', link: '' }))

function AdminHome() {
  const [ayar, setAyar] = useState(null)
  const [sekme, setSekme] = useState('duyuru')

  const [duyurular, setDuyurular] = useState(BOS_DUYURULAR)
  const [nedenBaslik, setNedenBaslik] = useState('')
  const [nedenMetin, setNedenMetin] = useState('')
  const [nedenOgeler, setNedenOgeler] = useState(BOS_OGELER)
  const [kesfetBaslik, setKesfetBaslik] = useState('')
  const [kesfetMetin, setKesfetMetin] = useState('')
  const [hikayeBaslik, setHikayeBaslik] = useState('')
  const [hikayeMetin, setHikayeMetin] = useState('')
  const [yeniBaslik, setYeniBaslik] = useState('')
  const [yeniMetin, setYeniMetin] = useState('')
  const [nasilBaslik, setNasilBaslik] = useState('')
  const [nasilMetin, setNasilMetin] = useState('')
  const [nasilAdimlar, setNasilAdimlar] = useState(BOS_ADIMLAR)
  const [sssBaslik, setSssBaslik] = useState('')
  const [sssListe, setSssListe] = useState(BOS_SSS)
  const [dosya, setDosya] = useState(null)
  const [kaldir, setKaldir] = useState(false)

  const [yukleniyor, setYukleniyor] = useState(true)
  const [kaydediliyor, setKaydediliyor] = useState(false)
  const [hata, setHata] = useState('')
  const [bildirim, setBildirim] = useState({ mesaj: '', tur: 'basari' })

  const bildirimKapat = useCallback(() => setBildirim({ mesaj: '', tur: 'basari' }), [])

  const doldur = (a) => {
    setAyar(a)
    const d = Array.isArray(a.announcements) ? a.announcements : []
    setDuyurular([0, 1, 2].map((i) => ({ text: d[i]?.text ?? '', link: d[i]?.link ?? '' })))
    setNedenBaslik(a.why_title ?? '')
    setNedenMetin(a.why_text ?? '')
    const o = Array.isArray(a.why_items) ? a.why_items : []
    setNedenOgeler([0, 1, 2, 3].map((i) => ({ title: o[i]?.title ?? '', text: o[i]?.text ?? '' })))
    setKesfetBaslik(a.discover_title ?? '')
    setKesfetMetin(a.discover_text ?? '')
    setHikayeBaslik(a.story_title ?? '')
    setHikayeMetin(a.story_text ?? '')
    setYeniBaslik(a.new_title ?? '')
    setYeniMetin(a.new_text ?? '')
    setNasilBaslik(a.howto_title ?? '')
    setNasilMetin(a.howto_text ?? '')
    const h = Array.isArray(a.howto_steps) ? a.howto_steps : []
    setNasilAdimlar([0, 1, 2, 3].map((i) => ({ title: h[i]?.title ?? '', text: h[i]?.text ?? '' })))
    setSssBaslik(a.faq_title ?? '')
    const f = Array.isArray(a.faq_items) ? a.faq_items : []
    setSssListe([0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ q: f[i]?.q ?? '', a: f[i]?.a ?? '' })))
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
        if (error || !data) setHata('Ayarlar yüklenemedi: ' + (error ? error.message : 'kayıt bulunamadı.'))
        else doldur(data)
        setYukleniyor(false)
      })
    return () => {
      iptal = true
    }
  }, [])

  const kaydet = async (e) => {
    e.preventDefault()
    setHata('')

    const yarim = sssListe.findIndex((x) => !!x.q.trim() !== !!x.a.trim())
    if (yarim >= 0) {
      setSekme('sss')
      return setHata(`${yarim + 1}. soruda soru ya da cevap eksik. İkisini de doldur ya da ikisini de boş bırak.`)
    }

    for (const d of duyurular) {
      if (d.text.trim() && d.link.trim() && !baglantiTuru(d.link)) {
        setSekme('duyuru')
        return setHata(
          'Duyuru bağlantısı "/" ile başlayan site içi bir adres (örn. /urunler) ya da "https://" ile başlayan bir adres olmalı.'
        )
      }
    }

    setKaydediliyor(true)

    let g
    try {
      g = await gorselIsle('site', ayar.story_image_url, { dosya, kaldir })
    } catch (err) {
      setKaydediliyor(false)
      setSekme('hikaye')
      return setHata('Fotoğraf yüklenemedi: ' + err.message)
    }

    const veri = {
      announcements: duyurular
        .filter((d) => d.text.trim())
        .map((d) => ({ text: d.text.trim(), link: d.link.trim() || null })),
      why_title: bos(nedenBaslik),
      why_text: bos(nedenMetin),
      why_items: nedenOgeler
        .filter((o) => o.title.trim())
        .map((o) => ({ title: o.title.trim(), text: o.text.trim() })),
      discover_title: bos(kesfetBaslik),
      discover_text: bos(kesfetMetin),
      story_title: bos(hikayeBaslik),
      story_text: bos(hikayeMetin),
      new_title: bos(yeniBaslik),
      new_text: bos(yeniMetin),
      howto_title: bos(nasilBaslik),
      howto_text: bos(nasilMetin),
      howto_steps: nasilAdimlar
        .filter((o) => o.title.trim())
        .map((o) => ({ title: o.title.trim(), text: o.text.trim() })),
      faq_title: bos(sssBaslik),
      faq_items: sssListe
        .filter((x) => x.q.trim() && x.a.trim())
        .map((x) => ({ q: x.q.trim(), a: x.a.trim() })),
      updated_at: new Date().toISOString(),
    }
    if (g.imageUrl !== undefined) veri.story_image_url = g.imageUrl

    const { data, error } = await supabase
      .from('site_settings')
      .update(veri)
      .eq('id', 1)
      .select()
      .maybeSingle()

    setKaydediliyor(false)

    if (error || !data) {
      await gorselSil('site', g.yeniYuklenen)
      return setHata('Kaydedilemedi: ' + (error ? error.message : 'ayar satırı bulunamadı ya da yetki yok.'))
    }

    await gorselSil('site', g.silinecek)
    ayarOnbellekSifirla()
    doldur(data)
    setBildirim({ mesaj: 'Ana sayfa yazıları kaydedildi ✓', tur: 'basari' })
  }

  const ogeDegistir = (i, alan, deger) =>
    setNedenOgeler((l) => l.map((o, n) => (n === i ? { ...o, [alan]: deger } : o)))

  const adimDegistir = (i, alan, deger) =>
    setNasilAdimlar((l) => l.map((o, n) => (n === i ? { ...o, [alan]: deger } : o)))

  const sssDegistir = (i, alan, deger) =>
    setSssListe((l) => l.map((o, n) => (n === i ? { ...o, [alan]: deger } : o)))

  const duyuruDegistir = (i, alan, deger) =>
    setDuyurular((l) => l.map((d, n) => (n === i ? { ...d, [alan]: deger } : d)))

  return (
    <>
      <div className="admin-ust">
        <h1 className="admin-baslik">Ana sayfa yazıları</h1>
        <Link to="/" target="_blank" rel="noreferrer" className="btn btn-ikinci">
          Ana sayfayı aç ↗
        </Link>
      </div>

      {yukleniyor && <p>Yükleniyor...</p>}

      {!yukleniyor && ayar && (
        <form className="admin-kutu form pf" onSubmit={kaydet}>
          <div className="pf-sekmeler" role="tablist" aria-label="Ana sayfa bölümleri">
            {SEKMELER.map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={sekme === s.id}
                className={`pf-sekme ${sekme === s.id ? 'secili' : ''}`}
                onClick={() => setSekme(s.id)}
              >
                {s.ad}
              </button>
            ))}
          </div>

          {sekme === 'duyuru' && (
            <div className="pf-icerik">
              <h3>Üst duyuru bandı (tüm sayfalarda)</h3>
              <small>
                Sitenin en üstündeki turuncu şerit. En fazla 3 duyuru yazabilirsin, birden fazla varsa
                sırayla kendiliğinden değişir. Boş bıraktığın satır görünmez. Gerçek olmayan kampanya ya
                da süre iddiası yazma.
              </small>

              {duyurular.map((d, i) => (
                <div className="hp-cift" key={i}>
                  <label>
                    {i + 1}. duyuru
                    <input
                      value={d.text}
                      onChange={(e) => duyuruDegistir(i, 'text', e.target.value)}
                      maxLength={160}
                    />
                  </label>
                  <label>
                    Bağlantı (isteğe bağlı)
                    <input
                      value={d.link}
                      onChange={(e) => duyuruDegistir(i, 'link', e.target.value)}
                      maxLength={300}
                      placeholder="örn. /urunler"
                    />
                  </label>
                </div>
              ))}
            </div>
          )}

          {sekme === 'neden' && (
            <div className="pf-icerik">
              <h3>Neden YaylaTadı?</h3>
              <small>Hepsini boş bırakırsan bölüm görünmez. Maddeler isteğe bağlıdır, boş maddeler görünmez.</small>

              <label>
                Başlık
                <input value={nedenBaslik} onChange={(e) => setNedenBaslik(e.target.value)} maxLength={80} />
              </label>

              <label>
                Yazı
                <textarea
                  rows={5}
                  value={nedenMetin}
                  onChange={(e) => setNedenMetin(e.target.value)}
                  maxLength={1200}
                />
                <small>{nedenMetin.length}/1200. Paragraf için bir satır boş bırak.</small>
              </label>

              {nedenOgeler.map((o, i) => (
                <div className="hp-cift" key={i}>
                  <label>
                    {i + 1}. madde başlığı
                    <input value={o.title} onChange={(e) => ogeDegistir(i, 'title', e.target.value)} maxLength={60} />
                  </label>
                  <label>
                    {i + 1}. madde açıklaması
                    <input value={o.text} onChange={(e) => ogeDegistir(i, 'text', e.target.value)} maxLength={160} />
                  </label>
                </div>
              ))}
            </div>
          )}

          {sekme === 'kesfet' && (
            <div className="pf-icerik">
              <h3>Ürünlerimizi Keşfedin bölümü</h3>
              <small>Bölümün altında ilk 8 ürün görünür. Ürün sırasını Ürünler sayfasından değiştirirsin.</small>

              <label>
                Başlık
                <input
                  value={kesfetBaslik}
                  onChange={(e) => setKesfetBaslik(e.target.value)}
                  maxLength={80}
                  placeholder="Ürünlerimizi Keşfedin"
                />
              </label>

              <label>
                Alt metin (isteğe bağlı)
                <input value={kesfetMetin} onChange={(e) => setKesfetMetin(e.target.value)} maxLength={200} />
              </label>

              <h3 style={{ marginTop: 10, paddingTop: 20, borderTop: '1px solid #eee7da' }}>Yeni gelenler bölümü</h3>
              <small>
                Ürünler sayfasında "Yeni" işaretlediğin ürünler (en fazla 6) gösterilir. Hiçbirini
                işaretlemezsen son 45 günde eklenen en yeni 3 ürün otomatik gösterilir. İkisi de yoksa
                bölüm gizlenir.
              </small>

              <label>
                Başlık
                <input
                  value={yeniBaslik}
                  onChange={(e) => setYeniBaslik(e.target.value)}
                  maxLength={80}
                  placeholder="Yeni Gelenler"
                />
              </label>

              <label>
                Alt metin (isteğe bağlı)
                <input value={yeniMetin} onChange={(e) => setYeniMetin(e.target.value)} maxLength={200} />
              </label>
            </div>
          )}

          {sekme === 'nasil' && (
            <div className="pf-icerik">
              <h3>Nasıl kullanılır? bölümü</h3>
              <small>
                En fazla 4 adım. Hiç adım yazmazsan bölüm sitede görünmez. Yalnızca doğrulanmış bilgi
                yaz, tıbbi iddia ya da kesin sağlık vaadi yazma.
              </small>

              <label>
                Başlık
                <input
                  value={nasilBaslik}
                  onChange={(e) => setNasilBaslik(e.target.value)}
                  maxLength={80}
                  placeholder="Nasıl Kullanılır?"
                />
              </label>

              <label>
                Alt metin (isteğe bağlı)
                <input value={nasilMetin} onChange={(e) => setNasilMetin(e.target.value)} maxLength={200} />
              </label>

              {nasilAdimlar.map((o, i) => (
                <div className="hp-cift" key={i}>
                  <label>
                    {i + 1}. adım başlığı
                    <input value={o.title} onChange={(e) => adimDegistir(i, 'title', e.target.value)} maxLength={50} />
                  </label>
                  <label>
                    {i + 1}. adım açıklaması
                    <input value={o.text} onChange={(e) => adimDegistir(i, 'text', e.target.value)} maxLength={160} />
                  </label>
                </div>
              ))}
            </div>
          )}

          {sekme === 'sss' && (
            <div className="pf-icerik">
              <h3>Sık sorulan sorular</h3>
              <small>
                En fazla 8 soru. Soru ve cevabı birlikte doldur, boş bıraktığın satır görünmez. Yalnızca
                doğru ve doğrulanabilir cevap yaz (kargo süresi, iade koşulu gibi bilgileri gerçekten
                geçerliyse yaz).
              </small>

              <label>
                Başlık
                <input
                  value={sssBaslik}
                  onChange={(e) => setSssBaslik(e.target.value)}
                  maxLength={80}
                  placeholder="Sık Sorulan Sorular"
                />
              </label>

              {sssListe.map((o, i) => (
                <div className="pf-secenekler" key={i}>
                  <label>
                    {i + 1}. soru
                    <input value={o.q} onChange={(e) => sssDegistir(i, 'q', e.target.value)} maxLength={140} />
                  </label>
                  <label>
                    {i + 1}. cevap
                    <textarea rows={3} value={o.a} onChange={(e) => sssDegistir(i, 'a', e.target.value)} maxLength={600} />
                  </label>
                </div>
              ))}
            </div>
          )}

          {sekme === 'hikaye' && (
            <div className="pf-icerik">
              <h3>YaylaTadı'nın Hikâyesi</h3>
              <small>Hikâye yazısını girmezsen bölüm sitede görünmez.</small>

              <label>
                Başlık
                <input
                  value={hikayeBaslik}
                  onChange={(e) => setHikayeBaslik(e.target.value)}
                  maxLength={100}
                  placeholder="YaylaTadı'nın Hikâyesi"
                />
              </label>

              <label>
                Hikâye
                <textarea
                  rows={12}
                  value={hikayeMetin}
                  onChange={(e) => setHikayeMetin(e.target.value)}
                  maxLength={5000}
                />
                <small>
                  {hikayeMetin.length}/5000. Paragraf için bir satır boş bırak. Yalnızca gerçek ve
                  doğrulanabilir bilgi yaz (kuruluş yılı, üretim yöntemi, sertifika gibi).
                </small>
              </label>

              <ImageUpload
                mevcutUrl={ayar.story_image_url}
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
              <small>Hikâye fotoğrafı isteğe bağlıdır. Dikey (4:5) fotoğraflar en iyi sonucu verir.</small>
            </div>
          )}

          {hata && <p className="login-hata pf-hata">{hata}</p>}

          <div className="pf-kaydet">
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

      <Toast mesaj={bildirim.mesaj} tur={bildirim.tur} onKapat={bildirimKapat} />
    </>
  )
}

export default AdminHome
