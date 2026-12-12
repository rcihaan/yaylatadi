# YAYLATADI proje notları (Claude için)

Kullanıcı Türkçe konuşur, Windows + VS Code kullanır. Adım adım, sade Türkçe anlat. Kod yorumları ve arayüz metinleri Türkçe olsun.

## Proje
- Doğal ürünler (önce fermente sirkeler) katalogu ve e-ticaret sitesi. Canlı: https://yaylatadi.com
- React 19 + Vite, React Router, düz CSS, Supabase (Postgres, RLS, Auth, Storage), Vercel (statik site + `api/*.js` sunucu fonksiyonları), Resend (e-posta), ödeme: PayTR iFrame API.
- Vercel Hobby planı: en fazla 12 sunucu fonksiyonu. `api/` içinde `_` ile başlayan dosyalar yardımcıdır, fonksiyon sayılmaz.

## Çalışma kuralları
1. **Canlıya doğrudan push yapma.** Her iş için ayrı dal aç (`git checkout -b ozellik-adi`), push et. Vercel preview adresi oluşur. Kullanıcı preview'da denedikten ve açıkça "main'e al" dedikten sonra `main`e birleştir.
2. `--force` push yapma. Commit ve push öncesi `npm run lint` ve `npm run build` çalıştır, hata varsa düzelt.
3. Commit etmeden önce `git status` ile dosyaları göster. `.env` ve secret içeren hiçbir dosyayı commit etme.
4. Veritabanı (Supabase) değişikliği gerekiyorsa `.sql` dosyası hazırla ve kullanıcıya göster. SQL'i kullanıcı Supabase SQL Editor'da çalıştırır. Sıra önemlidir: önce SQL, sonra kodu `main`e birleştirme. Bunu hatırlat. SQL'i tekrar çalıştırılabilir yaz (`if not exists`).
5. Canlı veritabanında ve preview'da aynı Supabase kullanılır. Test verisi oluşturursan kullanıcıya haber ver, temizletmeyi unutma.
6. **Değişiklik günlüğü:** Her iş bitince `DEGISIKLIKLER.md` dosyasının en üstüne kısa kayıt ekle (tarih, istek, yapılan, dosyalar, dal adı) ve aynı dalda commit et. Kayıt `main`e iş ile birlikte girer; `main`de görünen kayıt canlıdadır, ayrıca durum güncellemek için `main`e commit atma. Kullanıcı bu dosyayı claude.ai projesindeki sohbetle paylaşıyor; sade Türkçe yaz.
7. Çalıştırılan SQL dosyaları `sql/` klasöründe `YYYY-AA-GG-konu.sql` adıyla saklanır.

## Güvenlik
- Frontend'de yalnızca Supabase URL ve anon (publishable) anahtar bulunur (`VITE_` önekli).
- Secret'lar asla frontend'e, GitHub'a, `.env` dosyasına ya da sohbete yazılmaz: `SUPABASE_SERVICE_ROLE_KEY` (sb_secret), `RESEND_API_KEY`, `PAYTR_MERCHANT_KEY`, `PAYTR_MERCHANT_SALT`, `MESAJ_WEBHOOK_SECRET`. Bunlar yalnızca Vercel ortam değişkenlerindedir (Sensitive). `VITE_` önekiyle secret verme.
- Her tabloda RLS açık kalır. Yönetici yetkisi `admin_users` + `is_admin()` ile kontrol edilir. Anonim kullanıcı yalnızca `create_order` ve `get_order_public` fonksiyonlarını çağırabilir.
- Sipariş tutarı her zaman veritabanından hesaplanır, istemciden gelen fiyata güvenilmez.

## Ödeme
- `ODEME_SAGLAYICI` = `kapali` (varsayılan) | `sahte` (yalnızca preview) | `paytr`. Sahte mod production'da kod tarafından reddedilir.
- Bildirim adresi: `/api/odeme-bildirim` (imza doğrulanır, düz metin `OK` döner, tekrar eden bildirim işlenmez).
- `site_settings.shop_enabled` false iken satış kapalıdır. Kullanıcı istemeden açma.

## Önemli dosyalar
- `api/_lib.js` (ortak yardımcılar), `api/_odeme.js` (ödeme sonucu mantığı), `api/_siparis-eposta.js` (e-posta şablonları)
- `src/pages/` sayfalar, `src/admin/` yönetim paneli, `src/hooks/useSiteSettings.js` site ayarları
- `kurulum.sql` boş Supabase projesi için tam şema (mevcut dolu projede çalıştırılmaz)
