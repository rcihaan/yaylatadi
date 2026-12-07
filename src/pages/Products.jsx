import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useCategories } from '../hooks/useCategories'
import { useProducts } from '../hooks/useProducts'

function Products() {
  const { kategoriler } = useCategories()
  const [params, setParams] = useSearchParams()
  const seciliSlug = params.get('kategori')
  const araParam = params.get('ara') ?? ''

  const [metin, setMetin] = useState(araParam)
  const [oncekiAra, setOncekiAra] = useState(araParam)

  // Adres çubuğundaki arama değişirse (ör. menüden "Ürünler"e basınca) kutuyu eşitle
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
  })

  const kategoriSec = (slug) => {
    const yeni = new URLSearchParams(params)
    if (slug) yeni.set('kategori', slug)
    else yeni.delete('kategori')
    setParams(yeni)
  }

  const temizle = () => {
    setMetin('')
    setParams({})
  }

  const seciliAd = kategoriler.find((k) => k.slug === seciliSlug)?.name
  const filtreVar = !!seciliSlug || !!araParam

  return (
    <section className="bolum">
      <div className="bolum-baslik">
        <h2>Ürünler</h2>
      </div>

      <div className="arama-satiri">
        <input
          type="search"
          className="site-arama"
          placeholder="Ürün ara..."
          value={metin}
          onChange={(e) => setMetin(e.target.value)}
          maxLength={60}
          aria-label="Ürün ara"
        />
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

      {yukleniyor && <p>Yükleniyor...</p>}
      {hata && <p>Ürünler yüklenemedi: {hata}</p>}

      {!yukleniyor && !hata && (
        <p className="sonuc-bilgi">
          {urunler.length} ürün
          {araParam && <> — "{araParam}" araması</>}
          {seciliAd && <> — {seciliAd} kategorisi</>}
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
  )
}

export default Products
