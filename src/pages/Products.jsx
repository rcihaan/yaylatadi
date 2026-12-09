import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useCategories } from '../hooks/useCategories'
import { useProducts } from '../hooks/useProducts'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { useSayfaBasligi } from '../hooks/useSayfaBasligi'
import './Products.css'

function Products() {
  useSayfaBasligi(
    'Ürün Kataloğu | YaylaTadı',
    'Doğanın farklı tatlarını ve geleneksel ürünlerimizi bir arada keşfedin.'
  )

  const ayar = useSiteSettings()
  const { kategoriler } = useCategories()
  const [params, setParams] = useSearchParams()
  const seciliSlug = params.get('kategori')
  const araParam = params.get('ara') ?? ''
  const siralama = params.get('sirala') ?? 'sirali'
  const stokta = params.get('stok') === '1'

  const [metin, setMetin] = useState(araParam)
  const [oncekiAra, setOncekiAra] = useState(araParam)

  // Adres çubuğundaki arama değişirse kutuyu eşitle
  if (araParam !== oncekiAra) {
    setOncekiAra(araParam)
    setMetin(araParam)
  }

  // Yazmayı bitirince (350 ms sonra) adresi güncelle
  useEffect(() => {
    const zamanlayici = setTimeout(() => {
      const yeni = new URLSearchParams(params)
      if (metin.trim()) yeni.set('ara', metin.trim())
      else yeni.delete('ara')
      if (yeni.toString() !== params.toString()) setParams(yeni, { replace: true })
    }, 350)
    return () => clearTimeout(zamanlayici)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [metin])

  const { urunler, yukleniyor, hata } = useProducts({
    kategoriSlug: seciliSlug,
    arama: araParam,
    siralama,
    sadeceStokta: stokta,
  })

  const kategoriSec = (slug) => {
    const yeni = new URLSearchParams(params)
    if (slug) yeni.set('kategori', slug)
    else yeni.delete('kategori')
    setParams(yeni)
  }

  const siralamaSec = (deger) => {
    const yeni = new URLSearchParams(params)
    if (deger && deger !== 'sirali') yeni.set('sirala', deger)
    else yeni.delete('sirala')
    setParams(yeni, { replace: true })
  }

  const stokDegistir = (acik) => {
    const yeni = new URLSearchParams(params)
    if (acik) yeni.set('stok', '1')
    else yeni.delete('stok')
    setParams(yeni, { replace: true })
  }

  const temizle = () => {
    setMetin('')
    setParams({})
  }

  const seciliAd = kategoriler.find((k) => k.slug === seciliSlug)?.name
  const filtreVar = !!seciliSlug || !!araParam || stokta

  return (
    <div className="katalog">
      <header className="katalog-ust">
        <div className="katalog-ust-ic">
          <span className="kucuk-ust">Katalog</span>
          <h1>YaylaTadı Ürün Kataloğu</h1>
          <p>Doğanın farklı tatlarını ve geleneksel ürünlerimizi bir arada keşfedin.</p>
        </div>
      </header>

      <section className="bolum">
        <div className="arama-satiri">
          <input
            type="search"
            className="site-arama"
            placeholder="Ürün ara... (örn. elma)"
            value={metin}
            onChange={(e) => setMetin(e.target.value)}
            maxLength={60}
            aria-label="Ürün ara"
          />
          <select
            className="siralama"
            value={siralama}
            onChange={(e) => siralamaSec(e.target.value)}
            aria-label="Sıralama"
          >
            <option value="sirali">Önerilen sıra</option>
            <option value="yeni">En yeni</option>
            {ayar.shop_enabled && (
              <>
                <option value="fiyat-artan">Fiyat: düşükten yükseğe</option>
                <option value="fiyat-azalan">Fiyat: yüksekten düşüğe</option>
              </>
            )}
            <option value="ad-az">Ada göre (A-Z)</option>
            <option value="ad-za">Ada göre (Z-A)</option>
          </select>
          {filtreVar && (
            <button className="filtre-temizle" onClick={temizle}>
              Filtreleri temizle
            </button>
          )}
        </div>

        <div className="filtre-cubugu">
          <button
            className={`filtre-btn ${!seciliSlug ? 'secili' : ''}`}
            onClick={() => kategoriSec(null)}
          >
            Tümü
          </button>
          {kategoriler.map((k) => (
            <button
              key={k.id}
              className={`filtre-btn ${seciliSlug === k.slug ? 'secili' : ''}`}
              onClick={() => kategoriSec(k.slug)}
            >
              {k.name}
            </button>
          ))}
        </div>

        {ayar.shop_enabled && (
          <label className="stok-filtre">
            <input type="checkbox" checked={stokta} onChange={(e) => stokDegistir(e.target.checked)} />
            Yalnızca stokta olanlar
          </label>
        )}

        {yukleniyor && <p className="sonuc-bilgi">Yükleniyor...</p>}
        {hata && <p>Ürünler yüklenemedi: {hata}</p>}

        {!yukleniyor && !hata && (
          <p className="sonuc-bilgi">
            {urunler.length} ürün
            {araParam && <> · "{araParam}" araması</>}
            {seciliAd && <> · {seciliAd}</>}
            {stokta && <> · stokta olanlar</>}
          </p>
        )}

        {!yukleniyor && !hata && urunler.length === 0 && (
          <div className="bos-sonuc">
            <p>
              {filtreVar
                ? 'Aramanıza uygun ürün bulunamadı. Farklı bir kelime deneyin ya da filtreleri temizleyin.'
                : 'Henüz ürün eklenmedi.'}
            </p>
          </div>
        )}

        <div className="urun-grid">
          {urunler.map((u) => (
            <ProductCard key={u.id} urun={u} />
          ))}
        </div>
      </section>
    </div>
  )
}

export default Products
