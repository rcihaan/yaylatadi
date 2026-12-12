# Değişiklik günlüğü

Sitede yapılan işlerin kısa kaydı. En yeni en üstte.
Her iş bitince Claude Code buraya kayıt ekler (bkz. `CLAUDE.md`).
Kayıt, işle birlikte aynı dalda yazılır. GitHub'daki `main` dalında görünen her kayıt canlıdadır (yaylatadi.com).

---

## 2026-12-12 — Ürün seçenekleri (250 ml / 500 ml / 1 lt)
- **İstek:** Bir ürünün boyut gibi seçenekleri olsun, her seçeneğin kendi fiyatı olsun.
- **Yapılan:**
  - Ürün sayfasında fiyatın üstünde seçenek düğmeleri var. Varsayılan seçenek seçili gelir, seçim değişince fiyat değişir. Tükenen seçenek üstü çizili ve seçilemez.
  - Sepet satırı artık ürün + seçenektir. Aynı ürünün iki boyutu ayrı satırdır. Eski sepetler bozulmadan okunur.
  - Sepet, çekmece ve ödeme sayfasında ürün adının yanında seçenek görünür. Fiyat seçenekten gelir. Seçeneği kalkmış ya da tükenmiş satır uyarıyla gösterilir, toplama katılmaz.
  - Seçenekli ürünlerde katalog kartındaki düğme "Seçenek Seç" olur ve ürün sayfasına götürür.
  - Yönetim panelinde ürün formunun "Satış" sekmesine "Seçenekler" bölümü eklendi (etiket, fiyat, stokta, varsayılan, sıralama, silme). Seçenek varken ürünün kendi fiyat alanı kapalıdır, fiyat varsayılan seçenekten gelir. Ürün listesinde seçenek sayısı görünür.
  - Siparişte ürün adı "Elma Sirkesi (500 ml)" olarak kaydedilir. Yönetim siparişleri, e-postalar ve PayTR bunu olduğu gibi kullanır, ek değişiklik gerekmedi.
- **Veritabanı:** `sql/2026-12-12-urun-secenekleri.sql` (yeni `product_variants` tablosu, `create_order` güncellemesi). **Önce bu SQL Supabase'de çalıştırılmalı**, preview de ancak ondan sonra çalışır.
- **Dosyalar:** `src/utils/sepetSatir.js` (yeni), `src/lib/CartProvider.jsx`, `src/lib/cartContext.js`, `src/hooks/useProduct.js`, `src/hooks/useProducts.js`, `src/pages/ProductDetail.jsx`, `src/pages/ProductDetail.css`, `src/pages/Cart.jsx`, `src/pages/Cart.css`, `src/components/CartDrawer.jsx`, `src/pages/Checkout.jsx`, `src/components/ProductCard.jsx`, `src/pages/Favorites.jsx`, `src/admin/ProductForm.jsx`, `src/admin/AdminProducts.jsx`, `src/admin/ProductAdmin.css`, `sql/2026-12-12-urun-secenekleri.sql`
- **Dal:** `urun-secenekleri`

## 2026-12-12 — Değişiklik günlüğü
- **İstek:** claude.ai'deki sohbetin, Claude Code'da yapılan işleri görebilmesi.
- **Yapılan:** Bu dosya oluşturuldu. `CLAUDE.md`'ye "her iş bitince günlüğe kayıt ekle" kuralı eklendi.
- **Dosyalar:** `DEGISIKLIKLER.md`, `CLAUDE.md`
- **Dal:** `degisiklik-gunlugu`

## 2026-12-12 — Eski dalların temizliği
- **Yapılan:** `main`e tamamen birleşmiş tüm eski dallar yerelde ve GitHub'da silindi. Yalnızca `main` kaldı. Kod kaybı yok.
- **Durum:** tamamlandı

## 2026-12-12 — Supabase MCP bağlantısı
- **Yapılan:** `.mcp.json` depoya eklendi. Claude Code, Supabase'e **salt okunur** bağlanabiliyor (veritabanında değişiklik yapamaz, yalnızca okur).
- **Dosyalar:** `.mcp.json`
- **Durum:** main'e alındı

## 2026-12-12 — Supabase güvenlik ve performans düzeltmeleri
- **İstek:** Supabase'deki güvenlik/performans uyarılarını kontrol et, düzelt.
- **Kontrol sonucu:** Ciddi açık yok. 9 tablonun hepsinde RLS açık; yazma işlemleri yalnızca yöneticiye açık; sipariş yalnızca `create_order` ile oluşuyor.
- **Yapılan (SQL Editor'da çalıştırıldı ve doğrulandı):**
  - `sepet_ozeti` ve `slug_degistirme_engelle` fonksiyonlarında `search_path` sabitlendi.
  - `order_items.product_id` için indeks eklendi.
  - `admin_users` okuma kuralı `(select auth.uid())` kullanacak şekilde güncellendi. Yönetim paneli girişi denendi, çalışıyor.
  - Tetikleyici fonksiyonlarının (`mesaj_hiz_siniri`, `slug_degistirme_engelle`, `rls_auto_enable`) API'den doğrudan çağrılma izni kaldırıldı. Tetikleyiciler çalışmaya devam ediyor.
- **Bilerek bırakılan uyarılar:** `create_order`, `get_order_public`, `is_admin` dışarıdan çağrılabilir (sipariş akışı ve RLS bunlara dayanıyor). Sızdırılmış şifre koruması kapalı (Dashboard ayarı).
- **Not:** İletişim formunun hız sınırı tüm site için ortak (10 dk'da 10, günde 100 mesaj). Spam olursa ileride IP bazlı sınıra geçilebilir.
- **Dosyalar:** `sql/2026-12-12-guvenlik-duzeltmeleri.sql`
- **Durum:** main'e alındı

---

## Daha önceki işler (git geçmişinden özet)

### 2026-12-11
- PayTR ödeme altyapısı: sunucu tarafı, deneme (sahte) modu, ödeme sayfası. Satış hâlâ kapalı.
- Yönetici e-postası: bildirim birden fazla adrese gidebiliyor.
- Site başlığı ve Google açıklaması düzenlemeleri ("Doğal Yaşamın Tadında").
- Banner ve telefon kadraj ayarları, kategori satırları.

### 2026-12-10
- Alan adı yaylatadi.com; eski vercel.app adresi yönlendiriliyor.
- İletişim formu mesajları için e-posta bildirimi. Yedekleme aracı.
- Yönetim paneli baştan yenilendi: gruplu menü, telefon menüsü, dashboard, sekmeli ürün formu, kategoriler, bannerlar, siparişler, mesajlar, ayarlar.
- Ana sayfa: SSS ve nasıl kullanılır bölümleri, yeni gelenler kayan şerit (elle seçim), telefonda parmakla sürükleme, kategori kartları kaldırıldı.
- Header arama çubuğu, açılır footer, SEO düzeltmeleri, yasal bilgiler ayarlara taşındı, sipariş e-postaları.

### 2026-12-09
- E-ticaret temeli: stok, mağaza açma/kapama, kargo ayarı, sepet, sipariş oluşturma, sipariş yönetimi, yasal sayfalar, e-posta altyapısı.
- Ana sayfa: banner slider, duyuru bandı, kategori şeridi, kampanya ve güven bantları, çok tercih edilen ürünler.
- Ürün kartı: sepete ekle, tükendi rozeti; katalogda fiyat sıralaması ve stok filtresi; favoriler.
- Yazı tipleri kendi sunucumuzdan (Google Fonts kaldırıldı), ortak buton sistemi.
