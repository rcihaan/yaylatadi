import { useSayfaBasligi } from '../hooks/useSayfaBasligi'
import { useSiteSettings, kvkkOku } from '../hooks/useSiteSettings'
import './About.css'
import './Privacy.css'

const HAKLAR = [
  'Kişisel verilerinizin işlenip işlenmediğini öğrenme',
  'Kişisel verileriniz işlenmişse buna ilişkin bilgi talep etme',
  'İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme',
  'Yurt içinde veya yurt dışında verilerin aktarıldığı üçüncü kişileri bilme',
  'Eksik veya yanlış işlenmiş verilerin düzeltilmesini isteme',
  'Kanunda öngörülen şartlar çerçevesinde verilerin silinmesini veya yok edilmesini isteme',
  'Düzeltme, silme ve yok etme işlemlerinin verilerin aktarıldığı üçüncü kişilere bildirilmesini isteme',
  'İşlenen verilerin münhasıran otomatik sistemler vasıtasıyla analiz edilmesi suretiyle aleyhinize bir sonuç ortaya çıkmasına itiraz etme',
  'Kanuna aykırı işleme nedeniyle zarara uğramanız hâlinde zararın giderilmesini talep etme',
]

function Privacy() {
  useSayfaBasligi(
    'Aydınlatma Metni | YaylaTadı',
    'Kişisel verilerin işlenmesine ilişkin aydınlatma metni.'
  )

  const ayar = useSiteSettings()
  const KVKK = kvkkOku(ayar)

  const eksik = !KVKK.unvan.trim() || !KVKK.eposta.trim()
  const sorumlu = KVKK.unvan.trim() || 'YaylaTadı'

  return (
    <>
      <header className="sayfa-ust">
        <div className="sayfa-ust-ic">
          <span className="kucuk-ust">Gizlilik</span>
          <h1>Kişisel Verilerin Korunması Aydınlatma Metni</h1>
        </div>
      </header>

      <section className="bolum">
        <div className="metin-sayfa">
          {import.meta.env.DEV && eksik && (
            <p className="metin-uyari">
              Geliştirici uyarısı: Yönetim → Ayarlar → Yasal bilgiler bölümünde veri sorumlusu
              unvanı ve e-posta alanları boş. Canlıya almadan önce doldur. Bu uyarı yalnızca
              bilgisayarında görünür.
            </p>
          )}

          <h2>1. Veri sorumlusu</h2>
          <p>
            6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") kapsamında kişisel
            verileriniz, veri sorumlusu sıfatıyla {sorumlu} tarafından aşağıda açıklanan
            kapsamda işlenmektedir.
          </p>
          {KVKK.adres.trim() && <p>Adres: {KVKK.adres}</p>}
          {KVKK.eposta.trim() && <p>E-posta: {KVKK.eposta}</p>}

          <h2>2. İşlenen kişisel veriler</h2>
          <p>
            İletişim formunu doldurduğunuzda adınız, telefon numaranız veya e-posta adresiniz
            ve mesajınızın içeriği işlenir.
          </p>
          <p>
            Online sipariş verdiğinizde ad soyadınız, telefon numaranız, e-posta adresiniz,
            teslimat adresiniz (il ve ilçe dahil), varsa sipariş notunuz, sipariş içeriği, tutarı
            ve ödeme durumu işlenir. Sipariş e-posta adresiniz, siparişinizle ilgili bildirim
            e-postalarının (örneğin siparişinizin kargoya verildiğine dair bilgilendirme) size
            gönderilmesi için de kullanılır. Kart bilgileriniz tarafımızca işlenmez ve saklanmaz,
            ödeme lisanslı bir ödeme kuruluşu tarafından alınır. Formlarda yazmadığınız hiçbir
            bilgi toplanmaz.
          </p>

          <h2>3. İşleme amacı</h2>
          <p>
            Kişisel verileriniz, iletişim taleplerinizi almak, değerlendirmek ve size dönüş
            yapmak; siparişinizi almak, hazırlamak, teslim etmek, ödeme durumunu izlemek, sipariş
            durumuna ilişkin bildirim e-postaları göndermek, cayma ve iade süreçlerini yürütmek ve
            yasal yükümlülüklerimizi (fatura, muhasebe vb.) yerine getirmek amacıyla işlenir. Bu
            veriler pazarlama amacıyla kullanılmaz.
          </p>

          <h2>4. Toplama yöntemi ve hukuki sebep</h2>
          <p>
            Verileriniz, internet sitesindeki iletişim ve sipariş formları aracılığıyla
            elektronik ortamda otomatik yollarla toplanır. Hukuki sebepler şunlardır: iletişim
            taleplerinin yanıtlanması bakımından veri sorumlusunun meşru menfaati (KVKK madde
            5/2-f), sipariş bakımından sözleşmenin kurulması ve ifası (KVKK madde 5/2-c) ve
            mevzuattan doğan yükümlülüklerin yerine getirilmesi (KVKK madde 5/2-ç).
          </p>

          <h2>5. Verilerin aktarılması</h2>
          <p>
            Siparişlerin teslimi için ad, telefon ve adres bilgileriniz kargo firmasına; ödeme
            işlemi için gerekli bilgiler ödeme kuruluşuna; yasal yükümlülükler kapsamında mali
            müşavire ve yetkili kamu kurumlarına aktarılabilir.
          </p>
          <p>
            Sipariş bildirimlerinin e-posta ile gönderilmesi için ad soyadınız, e-posta adresiniz
            ve sipariş bilgileriniz, e-posta gönderim hizmeti sağlayıcısına aktarılır. İnternet
            sitesinin işletilmesi için kullanılan bulut altyapı hizmeti sağlayıcıları (veritabanı,
            barındırma ve e-posta gönderim hizmetleri) verilerinizin saklandığı ya da işlendiği
            sistemleri işletir. Bu sistemler yurt dışında bulunabilir.
          </p>

          <h2>6. Saklama süresi</h2>
          <p>
            İletişim mesajlarınız, talebiniz sonuçlandırılana kadar saklanır, ardından silinir
            veya anonim hâle getirilir. Sipariş verileriniz, ilgili mevzuatta (vergi, ticaret ve
            tüketici hukuku) öngörülen süreler boyunca saklanır, sürenin sonunda silinir, yok
            edilir veya anonim hâle getirilir.
          </p>

          <h2>7. KVKK madde 11 kapsamındaki haklarınız</h2>
          <p>Veri sahibi olarak aşağıdaki haklara sahipsiniz:</p>
          <ul>
            {HAKLAR.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>

          <h2>8. Başvuru</h2>
          <p>
            Yukarıdaki haklarınıza ilişkin taleplerinizi
            {KVKK.eposta.trim() ? ` ${KVKK.eposta} adresine` : ' veri sorumlusuna'} yazılı
            olarak iletebilirsiniz. Başvurunuz talebin niteliğine göre en kısa sürede ve en
            geç otuz gün içinde sonuçlandırılır.
          </p>

          {KVKK.sonGuncelleme.trim() && (
            <p className="metin-tarih">Son güncelleme: {KVKK.sonGuncelleme}</p>
          )}
        </div>
      </section>
    </>
  )
}

export default Privacy
