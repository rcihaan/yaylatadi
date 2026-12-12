import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import ProductCard from '../components/ProductCard'
import { useFavorites } from '../hooks/useFavorites'
import { useSayfaBasligi } from '../hooks/useSayfaBasligi'
import './About.css'

function Favorites() {
  useSayfaBasligi('Favorilerim | YaylaTadı', 'Favori ürünleriniz.')

  const { ids, cikar } = useFavorites()
  const [sonuc, setSonuc] = useState({ anahtar: '', urunler: [], hata: '' })

  const anahtar = [...ids].sort().join(',')

  useEffect(() => {
    if (!anahtar) return
    let iptal = false

    supabase
      .from('products')
      .select('id, name, slug, description, short_description, price, image_url, is_featured, is_sellable, in_stock, categories(name, slug), product_variants(id)')
      .in('id', anahtar.split(','))
      .eq('is_active', true)
      .then(({ data, error }) => {
        if (iptal) return
        setSonuc({ anahtar, urunler: data ?? [], hata: error ? error.message : '' })
      })

    return () => {
      iptal = true
    }
  }, [anahtar])

  const hazir = sonuc.anahtar === anahtar

  // Favori sırası korunur (en son eklenen en üstte)
  const harita = new Map(sonuc.urunler.map((u) => [u.id, u]))
  const liste = ids.map((id) => harita.get(id)).filter(Boolean)
  const kayip = hazir && !sonuc.hata ? ids.filter((id) => !harita.has(id)) : []

  return (
    <>
      <header className="sayfa-ust">
        <div className="sayfa-ust-ic">
          <span className="kucuk-ust">Favoriler</span>
          <h1>Favorilerim</h1>
        </div>
      </header>

      <section className="bolum">
        {ids.length === 0 && (
          <div className="bos-sonuc">
            <p>Henüz favori ürününüz yok. Beğendiğiniz ürünlerin kalbine dokunarak buraya ekleyebilirsiniz.</p>
            <p style={{ marginTop: '16px' }}>
              <Link to="/urunler" className="btn btn-ana">Ürünlere göz atın</Link>
            </p>
          </div>
        )}

        {ids.length > 0 && !hazir && <p>Yükleniyor...</p>}
        {sonuc.hata && <p>Favoriler yüklenemedi: {sonuc.hata}</p>}

        {ids.length > 0 && hazir && !sonuc.hata && (
          <p className="sonuc-bilgi">
            {liste.length} ürün. Favorileriniz yalnızca bu tarayıcıda saklanır.
          </p>
        )}

        {kayip.length > 0 && (
          <p className="sonuc-bilgi">
            {kayip.length} favori ürün artık mevcut değil (satıştan kalkmış olabilir).{' '}
            <button
              type="button"
              className="filtre-temizle"
              onClick={() => kayip.forEach((id) => cikar(id))}
            >
              Listeden temizle
            </button>
          </p>
        )}

        <div className="urun-grid">
          {liste.map((u) => (
            <ProductCard key={u.id} urun={u} />
          ))}
        </div>
      </section>
    </>
  )
}

export default Favorites
