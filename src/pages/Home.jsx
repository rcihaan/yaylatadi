import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import HeroSlider from '../components/HeroSlider'
import CategoryStrip from '../components/CategoryStrip'
import PopularProducts, { Kayan } from '../components/PopularProducts'
import TrustBand from '../components/TrustBand'
import ThinBanners from '../components/ThinBanners'
import { useProducts } from '../hooks/useProducts'
import { useCategories } from '../hooks/useCategories'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { useSayfaBasligi } from '../hooks/useSayfaBasligi'
import './Home.css'

// Boş satırla ayrılan metni paragraflara böler
function Paragraflar({ metin }) {
  return metin
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p, i) => <p key={i}>{p}</p>)
}

function Home() {
  useSayfaBasligi(
    'YaylaTadı | Doğal Yaşamın Tadında',
    "Fermente sirkeler, doğal yağlar, yöresel lezzetler ve bakım ürünlerini YaylaTadı'nda keşfedin. Doğallık ve lezzet bir arada."
  )

  const ayar = useSiteSettings()
  const tumu = useProducts({ limit: 300 })
  const { kategoriler } = useCategories()

  // Her kategori kendi satırında: yönetimdeki sıraya göre alt alta, yeni kategori otomatik altına eklenir
  const satirlar = useMemo(() => {
    const gruplar = new Map()
    for (const u of tumu.urunler) {
      const slug = u.categories?.slug ?? null
      if (!gruplar.has(slug)) gruplar.set(slug, [])
      gruplar.get(slug).push(u)
    }
    const liste = kategoriler
      .filter((k) => gruplar.has(k.slug))
      .map((k) => ({ slug: k.slug, ad: k.name, urunler: gruplar.get(k.slug).slice(0, 12) }))
    if (gruplar.has(null)) liste.push({ slug: null, ad: 'Diğer Ürünler', urunler: gruplar.get(null).slice(0, 12) })
    return liste
  }, [tumu.urunler, kategoriler])
  // Elle "Yeni" işaretlenen ürün varsa onlar, yoksa son 45 günde eklenenler gösterilir
  const yeniElle = useProducts({ sadeceYeni: true, limit: 6 })
  const yeniOtomatik = useProducts({ limit: 6, siralama: 'yeni', yeniGun: 45 })
  const yeniListe = yeniElle.yukleniyor
    ? []
    : yeniElle.urunler.length > 0
      ? yeniElle.urunler
      : yeniOtomatik.urunler

  const nedenBaslik = (ayar.why_title || '').trim()
  const nedenMetin = (ayar.why_text || '').trim()
  const nedenOgeler = (Array.isArray(ayar.why_items) ? ayar.why_items : [])
    .filter((i) => i && typeof i.title === 'string' && i.title.trim())
    .slice(0, 4)
  const nedenVar = ayar.yuklendi && (nedenBaslik || nedenMetin || nedenOgeler.length > 0)

  const kesfetBaslik = (ayar.discover_title || '').trim() || 'Ürünlerimizi Keşfedin'
  const kesfetMetin = (ayar.discover_text || '').trim()

  const yeniBaslik = (ayar.new_title || '').trim() || 'Yeni Gelenler'
  const yeniMetin = (ayar.new_text || '').trim()

  const hikayeMetin = (ayar.story_text || '').trim()
  const hikayeBaslik = (ayar.story_title || '').trim() || "YaylaTadı'nın Hikâyesi"
  const hikayeVar = ayar.yuklendi && hikayeMetin

  const nasilBaslik = (ayar.howto_title || '').trim() || 'Nasıl Kullanılır?'
  const nasilMetin = (ayar.howto_text || '').trim()
  const nasilAdimlar = (Array.isArray(ayar.howto_steps) ? ayar.howto_steps : [])
    .filter((i) => i && typeof i.title === 'string' && i.title.trim())
    .slice(0, 4)
  const nasilVar = ayar.yuklendi && nasilAdimlar.length > 0

  const sssBaslik = (ayar.faq_title || '').trim() || 'Sık Sorulan Sorular'
  const sssListe = (Array.isArray(ayar.faq_items) ? ayar.faq_items : [])
    .filter(
      (i) => i && typeof i.q === 'string' && i.q.trim() && typeof i.a === 'string' && i.a.trim()
    )
    .slice(0, 8)
  const sssVar = ayar.yuklendi && sssListe.length > 0

  return (
    <>
      <HeroSlider />
      <CategoryStrip />
      <PopularProducts />
      <TrustBand />
      <ThinBanners />

      {yeniListe.length > 0 && (
        <section className="bolum populer">
          <div className="bolum-baslik">
            <div>
              <h2>{yeniBaslik}</h2>
              {yeniMetin && <p className="bolum-metin">{yeniMetin}</p>}
            </div>
            <Link to="/urunler">Tümünü gör →</Link>
          </div>
          {/* Liste değişince bileşen sıfırdan kurulur */}
          <Kayan key={yeniListe.map((u) => u.id).join(',')} urunler={yeniListe} yeni />
        </section>
      )}

      {nedenVar && (
        <section className="neden bolum" id="marka">
          <div className={`neden-ic ${nedenOgeler.length === 0 ? 'tek' : ''}`}>
            <div className="neden-yazi">
              {nedenBaslik && <h2>{nedenBaslik}</h2>}
              {nedenMetin && <Paragraflar metin={nedenMetin} />}
            </div>

            {nedenOgeler.length > 0 && (
              <ul className="neden-liste">
                {nedenOgeler.map((o, i) => (
                  <li key={i}>
                    <span className="neden-no">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <h3>{o.title}</h3>
                      {typeof o.text === 'string' && o.text.trim() && <p>{o.text}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {(tumu.yukleniyor || tumu.urunler.length > 0) && (
        <section className="bolum populer">
          <div className="bolum-baslik">
            <div>
              <h2>{kesfetBaslik}</h2>
              {kesfetMetin && <p className="bolum-metin">{kesfetMetin}</p>}
            </div>
            <Link to="/urunler">Tümünü gör →</Link>
          </div>
          {tumu.yukleniyor && <p>Yükleniyor...</p>}
          {tumu.hata && <p>Ürünler yüklenemedi: {tumu.hata}</p>}
          {satirlar.map((satir) => (
            <div className="kat-satir" key={satir.slug ?? 'diger'}>
              <div className="kat-satir-baslik">
                <h3>{satir.ad}</h3>
                {satir.slug && <Link to={`/urunler?kategori=${satir.slug}`}>Tümü →</Link>}
              </div>
              <Kayan key={satir.urunler.map((u) => u.id).join(',')} urunler={satir.urunler} />
            </div>
          ))}
        </section>
      )}

      {nasilVar && (
        <section className="nasil bolum">
          <div className="nasil-ust">
            <h2>{nasilBaslik}</h2>
            {nasilMetin && <p className="bolum-metin">{nasilMetin}</p>}
          </div>
          <ol className="nasil-liste">
            {nasilAdimlar.map((a, i) => (
              <li key={i}>
                <span className="nasil-no">{i + 1}</span>
                <h3>{a.title}</h3>
                {typeof a.text === 'string' && a.text.trim() && <p>{a.text}</p>}
              </li>
            ))}
          </ol>
        </section>
      )}

      {hikayeVar && (
        <section className="hikaye bolum">
          <div className={`hikaye-ic ${ayar.story_image_url ? 'gorselli' : ''}`}>
            {ayar.story_image_url && (
              <div className="hikaye-gorsel">
                <img src={ayar.story_image_url} alt="" loading="lazy" />
              </div>
            )}
            <div className="hikaye-yazi">
              <span className="kucuk-ust">Hikâyemiz</span>
              <h2>{hikayeBaslik}</h2>
              <div className="hikaye-metin">
                <Paragraflar metin={hikayeMetin} />
              </div>
            </div>
          </div>
        </section>
      )}

      {sssVar && (
        <section className="sss bolum">
          <div className="sss-ic">
            <h2>{sssBaslik}</h2>
            <div className="sss-liste">
              {sssListe.map((s, i) => (
                <details key={i} className="sss-oge">
                  <summary>{s.q}</summary>
                  <p>{s.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}

export default Home
