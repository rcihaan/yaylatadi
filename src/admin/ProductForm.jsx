import { useState } from 'react'
import { slugOlustur } from '../utils/slug'
import ImageUpload from './ImageUpload'
import GalleryUpload from './GalleryUpload'
import ConfirmDialog from './ConfirmDialog'
import './AdminProducts.css'
import './ProductAdmin.css'

const SEKMELER = [
  { id: 'temel', ad: 'Temel' },
  { id: 'gorsel', ad: 'Görseller' },
  { id: 'detay', ad: 'Detaylar' },
  { id: 'satis', ad: 'Satış' },
  { id: 'seo', ad: 'SEO' },
]

const bos = (d) => (d ?? '').trim() || null

// Formdaki seçenek satırlarına React anahtarı vermek için sayaç
let sonAnahtar = 0
const yeniAnahtar = () => `yeni-${++sonAnahtar}`

// "125,50" gibi yazılan fiyatı sayıya çevirir, geçersizse NaN döner
const sayiyaCevir = (d) => {
  const metin = String(d ?? '').trim()
  return metin === '' ? NaN : Number(metin.replace(',', '.'))
}

function ProductForm({ urun, galeri = [], kategoriler, onKaydet, onIptal, kaydediliyor, hata }) {
  const duzenleme = !!urun

  const [sekme, setSekme] = useState('temel')

  const [ad, setAd] = useState(urun?.name ?? '')
  const [slug, setSlug] = useState(urun?.slug ?? '')
  const [slugElle, setSlugElle] = useState(false)
  const [kategoriId, setKategoriId] = useState(urun?.category_id ?? '')
  const [kisa, setKisa] = useState(urun?.short_description ?? '')
  const [aciklama, setAciklama] = useState(urun?.description ?? '')
  const [aktif, setAktif] = useState(urun?.is_active ?? true)
  const [populer, setPopuler] = useState(urun?.is_popular ?? false)
  const [yeni, setYeni] = useState(urun?.is_new ?? false)

  const [gorselDosya, setGorselDosya] = useState(null)
  const [gorselKaldir, setGorselKaldir] = useState(false)
  const [galeriSilinen, setGaleriSilinen] = useState([])
  const [galeriYeni, setGaleriYeni] = useState([])

  const [icerik, setIcerik] = useState(urun?.ingredients ?? '')
  const [hacim, setHacim] = useState(urun?.volume ?? '')
  const [saklama, setSaklama] = useState(urun?.storage_info ?? '')
  const [kullanim, setKullanim] = useState(urun?.usage_info ?? '')

  const [fiyat, setFiyat] = useState(urun?.price ?? '')
  const [satisaAcik, setSatisaAcik] = useState(urun?.is_sellable ?? false)
  const [stokta, setStokta] = useState(urun?.in_stock ?? true)

  // Seçenekler (250 ml / 500 ml / 1 lt): her birinin kendi fiyatı ve stok durumu var
  const [ilkSecenekler] = useState(() =>
    (urun?.product_variants ?? []).map((v) => ({
      anahtar: v.id,
      id: v.id,
      label: v.label,
      price: String(v.price),
      in_stock: v.in_stock,
      is_default: v.is_default,
    }))
  )
  const [secenekler, setSecenekler] = useState(ilkSecenekler)
  const secenekVar = secenekler.length > 0
  const varsayilanSecenek = secenekler.find((s) => s.is_default)

  const [seoBaslik, setSeoBaslik] = useState(urun?.seo_title ?? '')
  const [seoAciklama, setSeoAciklama] = useState(urun?.seo_description ?? '')

  const [yerelHata, setYerelHata] = useState('')
  const [vazgecOnay, setVazgecOnay] = useState(false)

  const degisti =
    ad !== (urun?.name ?? '') ||
    kategoriId !== (urun?.category_id ?? '') ||
    kisa !== (urun?.short_description ?? '') ||
    aciklama !== (urun?.description ?? '') ||
    aktif !== (urun?.is_active ?? true) ||
    populer !== (urun?.is_popular ?? false) ||
    yeni !== (urun?.is_new ?? false) ||
    !!gorselDosya ||
    gorselKaldir ||
    galeriSilinen.length > 0 ||
    galeriYeni.length > 0 ||
    icerik !== (urun?.ingredients ?? '') ||
    hacim !== (urun?.volume ?? '') ||
    saklama !== (urun?.storage_info ?? '') ||
    kullanim !== (urun?.usage_info ?? '') ||
    String(fiyat) !== String(urun?.price ?? '') ||
    satisaAcik !== (urun?.is_sellable ?? false) ||
    stokta !== (urun?.in_stock ?? true) ||
    seoBaslik !== (urun?.seo_title ?? '') ||
    seoAciklama !== (urun?.seo_description ?? '') ||
    JSON.stringify(secenekler) !== JSON.stringify(ilkSecenekler) ||
    (!duzenleme && slug !== '')

  const vazgec = () => {
    if (degisti) setVazgecOnay(true)
    else onIptal()
  }

  const adDegisti = (e) => {
    const yeni = e.target.value
    setAd(yeni)
    if (!duzenleme && !slugElle) setSlug(slugOlustur(yeni))
  }

  const secenekDegistir = (anahtar, alan, deger) =>
    setSecenekler((liste) => liste.map((s) => (s.anahtar === anahtar ? { ...s, [alan]: deger } : s)))

  const varsayilanYap = (anahtar) =>
    setSecenekler((liste) => liste.map((s) => ({ ...s, is_default: s.anahtar === anahtar })))

  const secenekEkle = () =>
    setSecenekler((liste) => [
      ...liste,
      {
        anahtar: yeniAnahtar(),
        id: null,
        label: '',
        // İlk seçenek eklenirken ürünün mevcut fiyatı öneri olarak gelir
        price: liste.length === 0 ? String(fiyat ?? '') : '',
        in_stock: true,
        is_default: liste.length === 0,
      },
    ])

  const secenekSil = (anahtar) =>
    setSecenekler((liste) => {
      const kalan = liste.filter((s) => s.anahtar !== anahtar)
      // Varsayılan silindiyse ilk kalan seçenek varsayılan olur
      if (kalan.length > 0 && !kalan.some((s) => s.is_default)) {
        return kalan.map((s, i) => ({ ...s, is_default: i === 0 }))
      }
      return kalan
    })

  const secenekTasi = (i, yon) =>
    setSecenekler((liste) => {
      const j = i + yon
      if (j < 0 || j >= liste.length) return liste
      const yeni = [...liste]
      ;[yeni[i], yeni[j]] = [yeni[j], yeni[i]]
      return yeni
    })

  const gonder = (e) => {
    e.preventDefault()
    setYerelHata('')

    const temizAd = ad.trim()
    const temizSlug = slugOlustur(slug)

    if (!temizAd) {
      setSekme('temel')
      return setYerelHata('Ürün adı boş olamaz.')
    }
    if (!temizSlug) {
      setSekme('temel')
      return setYerelHata('Ürün adresi (slug) boş olamaz.')
    }

    // Seçenek kontrolleri
    const temizSecenekler = []
    if (secenekVar) {
      const gorulen = new Set()
      for (const [i, s] of secenekler.entries()) {
        const etiket = s.label.trim()
        const sira = `${i + 1}. seçenek`
        if (!etiket || etiket.length > 30) {
          setSekme('satis')
          return setYerelHata(`${sira}: etiket 1-30 karakter olmalı (örn. 500 ml).`)
        }
        const kucuk = etiket.toLowerCase()
        if (gorulen.has(kucuk)) {
          setSekme('satis')
          return setYerelHata(`"${etiket}" etiketi birden fazla kez kullanılmış.`)
        }
        gorulen.add(kucuk)
        const fiyatS = sayiyaCevir(s.price)
        if (!(fiyatS > 0)) {
          setSekme('satis')
          return setYerelHata(`${sira} (${etiket}): fiyat 0'dan büyük bir sayı olmalı (örn. 125,50).`)
        }
        temizSecenekler.push({
          id: s.id,
          label: etiket,
          price: Math.round(fiyatS * 100) / 100,
          in_stock: s.in_stock,
          is_default: s.is_default,
          sort_order: i,
        })
      }
      if (temizSecenekler.filter((s) => s.is_default).length !== 1) {
        setSekme('satis')
        return setYerelHata('Seçenekli üründe tam olarak bir varsayılan seçenek işaretlenmeli.')
      }
    }

    let fiyatSayi = null
    if (secenekVar) {
      // Ürün fiyatı varsayılan seçenekten gelir (veritabanı da aynı şekilde eşitler)
      fiyatSayi = temizSecenekler.find((s) => s.is_default).price
    } else if (String(fiyat).trim() !== '') {
      fiyatSayi = Number(String(fiyat).replace(',', '.'))
      if (Number.isNaN(fiyatSayi) || fiyatSayi < 0) {
        setSekme('satis')
        return setYerelHata('Fiyat geçerli bir sayı olmalı (örn. 125,50).')
      }
    }

    if (satisaAcik && !(fiyatSayi > 0)) {
      setSekme('satis')
      return setYerelHata("Satışa açık ürünün fiyatı girilmiş ve 0'dan büyük olmalı.")
    }

    onKaydet(
      {
        name: temizAd,
        slug: temizSlug,
        category_id: kategoriId || null,
        short_description: bos(kisa),
        description: bos(aciklama),
        is_active: aktif,
        is_popular: populer,
        is_new: yeni,
        ingredients: bos(icerik),
        volume: bos(hacim),
        storage_info: bos(saklama),
        usage_info: bos(kullanim),
        price: fiyatSayi,
        is_sellable: satisaAcik,
        in_stock: stokta,
        seo_title: bos(seoBaslik),
        seo_description: bos(seoAciklama),
      },
      { dosya: gorselDosya, kaldir: gorselKaldir },
      {
        silinecekler: galeri.filter((g) => galeriSilinen.includes(g.id)),
        yeniler: galeriYeni,
      },
      temizSecenekler
    )
  }

  return (
    <form className="admin-kutu form pf" onSubmit={gonder}>
      <div className="pf-ust">
        <h3>{duzenleme ? `Ürünü düzenle: ${urun.name}` : 'Yeni ürün ekle'}</h3>
      </div>

      <div className="pf-sekmeler" role="tablist" aria-label="Ürün bölümleri">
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

      {sekme === 'temel' && (
        <div className="pf-icerik">
          <label>
            Ürün adı *
            <input value={ad} onChange={adDegisti} maxLength={150} />
          </label>

          <label>
            Ürün adresi (slug) *
            <input
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value)
                setSlugElle(true)
              }}
              disabled={duzenleme}
              maxLength={150}
            />
            <small>
              {duzenleme
                ? 'QR kodlar bozulmasın diye ürün oluşturulduktan sonra değiştirilemez.'
                : 'Otomatik üretilir. İstersen değiştirebilirsin, kaydedildikten sonra sabit kalır.'}{' '}
              Adres: /urunler/{slugOlustur(slug) || '...'}
            </small>
          </label>

          <label>
            Kategori
            <select value={kategoriId} onChange={(e) => setKategoriId(e.target.value)}>
              <option value="">Kategorisiz</option>
              {kategoriler.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.name}
                  {k.is_active ? '' : ' (pasif)'}
                </option>
              ))}
            </select>
          </label>

          <label>
            Kısa açıklama
            <input
              value={kisa}
              onChange={(e) => setKisa(e.target.value)}
              maxLength={160}
              placeholder="Katalog kartında ve ürün başlığının altında görünür"
            />
            <small>{kisa.length}/160</small>
          </label>

          <label>
            Detaylı açıklama
            <textarea rows={7} value={aciklama} onChange={(e) => setAciklama(e.target.value)} />
          </label>

          <div className="pf-secenekler">
            <label className="onay">
              <input type="checkbox" checked={aktif} onChange={(e) => setAktif(e.target.checked)} />
              Yayında (kapalıysa taslak, sitede görünmez)
            </label>
            <label className="onay">
              <input type="checkbox" checked={populer} onChange={(e) => setPopuler(e.target.checked)} />
              Ana sayfadaki "Çok tercih edilen" bölümünde göster
            </label>
            <label className="onay">
              <input type="checkbox" checked={yeni} onChange={(e) => setYeni(e.target.checked)} />
              Ana sayfadaki "Yeni gelenler" bölümünde göster
            </label>
          </div>
        </div>
      )}

      {sekme === 'gorsel' && (
        <div className="pf-icerik">
          <ImageUpload
            mevcutUrl={urun?.image_url}
            dosya={gorselDosya}
            kaldir={gorselKaldir}
            onDosya={(d) => {
              setGorselDosya(d)
              setGorselKaldir(false)
            }}
            onKaldir={() => {
              setGorselDosya(null)
              setGorselKaldir(true)
            }}
            onHata={setYerelHata}
          />

          <GalleryUpload
            mevcut={galeri}
            silinen={galeriSilinen}
            yeni={galeriYeni}
            onMevcutSil={(id) => setGaleriSilinen((s) => [...s, id])}
            onYeniEkle={(dosyalar) => setGaleriYeni((y) => [...y, ...dosyalar])}
            onYeniKaldir={(i) => setGaleriYeni((y) => y.filter((_, n) => n !== i))}
            onHata={setYerelHata}
          />
        </div>
      )}

      {sekme === 'detay' && (
        <div className="pf-icerik">
          <label>
            İçerik / hammaddeler
            <textarea rows={3} value={icerik} onChange={(e) => setIcerik(e.target.value)} />
          </label>

          <label>
            Hacim veya ağırlık
            <input
              value={hacim}
              onChange={(e) => setHacim(e.target.value)}
              maxLength={80}
              placeholder="örn. 500 ml"
            />
          </label>

          <label>
            Saklama koşulları
            <textarea rows={2} value={saklama} onChange={(e) => setSaklama(e.target.value)} />
          </label>

          <label>
            Kullanım bilgisi
            <textarea rows={3} value={kullanim} onChange={(e) => setKullanim(e.target.value)} />
            <small>Yalnızca doğrulanmış bilgi yaz. Tıbbi iddia ya da kesin sağlık vaadi yazma.</small>
          </label>

          <small>Boş bıraktığın alanlar ürün sayfasında görünmez.</small>
        </div>
      )}

      {sekme === 'satis' && (
        <div className="pf-icerik">
          <label>
            Fiyat (₺, KDV dahil)
            <input
              value={secenekVar ? varsayilanSecenek?.price ?? '' : fiyat}
              onChange={(e) => setFiyat(e.target.value)}
              inputMode="decimal"
              placeholder="örn. 125,50"
              disabled={secenekVar}
            />
            <small>
              {secenekVar
                ? 'Fiyat varsayılan seçenekten gelir. Değiştirmek için aşağıdaki seçenekleri düzenle.'
                : 'Katalogda boş bırakılabilir. Satışa açık ürünlerde zorunludur.'}
            </small>
          </label>

          <fieldset className="pf-varyant">
            <legend>Seçenekler</legend>
            <small>
              Ürünün 250 ml / 500 ml / 1 lt gibi seçenekleri varsa buraya ekle. Her seçeneğin kendi
              fiyatı olur, müşteri ürün sayfasında seçer. Seçenek yoksa boş bırak.
            </small>

            {secenekVar && (
              <div className="pf-varyant-liste">
                <div className="pf-varyant-baslik" aria-hidden="true">
                  <span />
                  <span>Etiket</span>
                  <span>Fiyat (₺)</span>
                  <span>Stokta</span>
                  <span>Varsayılan</span>
                  <span />
                </div>
                {secenekler.map((s, i) => (
                  <div key={s.anahtar} className="pf-varyant-satir">
                    <div className="pf-varyant-sira">
                      <button
                        type="button"
                        className="sira-btn"
                        onClick={() => secenekTasi(i, -1)}
                        disabled={i === 0}
                        aria-label="Yukarı taşı"
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        className="sira-btn"
                        onClick={() => secenekTasi(i, 1)}
                        disabled={i === secenekler.length - 1}
                        aria-label="Aşağı taşı"
                      >
                        ▼
                      </button>
                    </div>
                    <input
                      value={s.label}
                      onChange={(e) => secenekDegistir(s.anahtar, 'label', e.target.value)}
                      maxLength={30}
                      placeholder="örn. 500 ml"
                      aria-label={`${i + 1}. seçenek etiketi`}
                    />
                    <input
                      value={s.price}
                      onChange={(e) => secenekDegistir(s.anahtar, 'price', e.target.value)}
                      inputMode="decimal"
                      placeholder="örn. 125,50"
                      aria-label={`${i + 1}. seçenek fiyatı`}
                    />
                    <label className="pf-varyant-kutu">
                      <input
                        type="checkbox"
                        checked={s.in_stock}
                        onChange={(e) => secenekDegistir(s.anahtar, 'in_stock', e.target.checked)}
                      />
                      <span className="pf-varyant-mobil">Stokta</span>
                    </label>
                    <label className="pf-varyant-kutu">
                      <input
                        type="radio"
                        name="varsayilan-secenek"
                        checked={s.is_default}
                        onChange={() => varsayilanYap(s.anahtar)}
                      />
                      <span className="pf-varyant-mobil">Varsayılan</span>
                    </label>
                    <button type="button" className="pf-varyant-sil" onClick={() => secenekSil(s.anahtar)}>
                      Sil
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button type="button" className="btn btn-ikinci pf-varyant-ekle" onClick={secenekEkle}>
              + Seçenek ekle
            </button>
            {secenekVar && (
              <small>
                Varsayılan seçenek ürün sayfası açılınca seçili gelir; katalogdaki fiyat onun fiyatıdır.
                Tüm seçenekleri silersen ürünün kendi fiyatı yeniden düzenlenebilir.
              </small>
            )}
          </fieldset>

          <div className="pf-secenekler">
            <label className="onay">
              <input type="checkbox" checked={satisaAcik} onChange={(e) => setSatisaAcik(e.target.checked)} />
              Satışa açık (sepete eklenebilir, fiyat gerekli)
            </label>
            <label className="onay">
              <input type="checkbox" checked={stokta} onChange={(e) => setStokta(e.target.checked)} />
              Stokta var
            </label>
          </div>

          <small>
            Bu ayarlar yalnızca Ayarlar → Satış ve kargo bölümünden <strong>Online satış</strong>{' '}
            açıldığında sitede etkili olur. Kapalıyken ürün yalnızca katalogda görünür.
          </small>
        </div>
      )}

      {sekme === 'seo' && (
        <div className="pf-icerik">
          <label>
            SEO başlığı
            <input
              value={seoBaslik}
              onChange={(e) => setSeoBaslik(e.target.value)}
              maxLength={70}
              placeholder="Boşsa ürün adı kullanılır"
            />
            <small>{seoBaslik.length}/70</small>
          </label>

          <label>
            SEO açıklaması
            <textarea
              rows={3}
              value={seoAciklama}
              onChange={(e) => setSeoAciklama(e.target.value)}
              maxLength={160}
            />
            <small>{seoAciklama.length}/160. Arama sonuçlarında ve paylaşım önizlemesinde görünür.</small>
          </label>
        </div>
      )}

      {(yerelHata || hata) && <p className="login-hata pf-hata">{yerelHata || hata}</p>}

      <div className="pf-kaydet">
        <button type="submit" className="btn btn-ana" disabled={kaydediliyor}>
          {kaydediliyor ? 'Kaydediliyor...' : 'Kaydet'}
        </button>
        <button type="button" className="btn btn-ikinci" onClick={vazgec} disabled={kaydediliyor}>
          Vazgeç
        </button>
      </div>

      {vazgecOnay && (
        <ConfirmDialog
          baslik="Değişiklikler kaydedilmedi"
          mesaj="Yaptığın değişiklikler kaybolacak. Çıkmak istediğine emin misin?"
          onayMetni="Evet, çık"
          onOnay={onIptal}
          onIptal={() => setVazgecOnay(false)}
        />
      )}
    </form>
  )
}

export default ProductForm
