import { Link } from 'react-router-dom'
import { useSayfaBasligi } from '../hooks/useSayfaBasligi'
import { useSiteSettings, saticiOku } from '../hooks/useSiteSettings'
import './About.css'
import './Privacy.css'

function useSatici() {
  return saticiOku(useSiteSettings())
}

const dolu = (d) => (d ?? '').trim() !== ''
const para = (n) =>
  Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺'

function Duzen({ ust, baslik, children }) {
  const ayar = useSiteSettings()
  const SATICI = saticiOku(ayar)
  const eksik = !dolu(SATICI.unvan) || !dolu(SATICI.adres) || !dolu(SATICI.eposta) || !dolu(SATICI.vergiNo)

  return (
    <>
      <header className="sayfa-ust">
        <div className="sayfa-ust-ic">
          <span className="kucuk-ust">{ust}</span>
          <h1>{baslik}</h1>
        </div>
      </header>

      <section className="bolum">
        <div className="metin-sayfa">
          {import.meta.env.DEV && eksik && (
            <p className="metin-uyari">
              Geliştirici uyarısı: Yönetim → Ayarlar → Yasal bilgiler bölümünde unvan, adres,
              e-posta ya da vergi numarası boş. Canlıya almadan önce doldur. Bu uyarı yalnızca
              bilgisayarında görünür.
            </p>
          )}
          {ayar.yuklendi ? children : <p>Yükleniyor...</p>}
          {dolu(SATICI.sonGuncelleme) && (
            <p className="metin-tarih">Son güncelleme: {SATICI.sonGuncelleme}</p>
          )}
        </div>
      </section>
    </>
  )
}

function SaticiBlok() {
  const SATICI = useSatici()
  const vergi = [SATICI.vergiDairesi, SATICI.vergiNo].filter(dolu).join(' / ')
  const satirlar = [
    ['Unvan', SATICI.unvan],
    ['Adres', SATICI.adres],
    ['Vergi dairesi / no', vergi],
    ['MERSİS no', SATICI.mersis],
    ['Telefon', SATICI.telefon],
    ['E-posta', SATICI.eposta],
  ].filter(([, d]) => dolu(d))

  return (
    <>
      {satirlar.map(([e, d]) => (
        <p key={e}>
          <strong>{e}:</strong> {d}
        </p>
      ))}
    </>
  )
}

function Istisnalar() {
  const SATICI = useSatici()
  return (
    <>
      <p>
        Mevzuatta sayılan bazı mallar için cayma hakkı kullanılamaz. Bunlar arasında çabuk
        bozulabilen ya da son kullanma tarihi geçebilecek mallar, teslimden sonra ambalajı,
        bandı, mührü ya da paketi açılmış olup iadesi sağlık ve hijyen açısından uygun olmayan
        mallar, teslimden sonra başka ürünlerle karışan ve doğası gereği ayrıştırılması mümkün
        olmayan mallar ile alıcının istekleri doğrultusunda hazırlanan mallar bulunur.
      </p>
      {SATICI.iadeDisi.length > 0 && (
        <>
          <p>Bu kapsamda aşağıdaki ürünlerin iadesi kabul edilmez:</p>
          <ul>
            {SATICI.iadeDisi.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}

function IadeAdimlari() {
  const SATICI = useSatici()
  return (
    <>
      <p>
        Cayma hakkınızı kullanmak istiyorsanız, ürünü teslim aldığınız tarihten itibaren on dört
        gün içinde
        {dolu(SATICI.eposta) ? ` ${SATICI.eposta} adresine` : ' satıcıya'} yazılı olarak bildirimde
        bulunmanız yeterlidir. Bildirimde sipariş numaranızı belirtin.
      </p>
      <p>
        Bildirimden sonra on dört gün içinde ürünü orijinal ambalajıyla birlikte
        {dolu(SATICI.adres) ? ` ${SATICI.adres} adresine` : ' satıcının bildireceği adrese'}{' '}
        göndermeniz gerekir. Cayma hakkının kullanılması hâlinde geri gönderme masrafları
        alıcıya aittir.
        {dolu(SATICI.iadeKargoNotu) && ` ${SATICI.iadeKargoNotu}`}
      </p>
    </>
  )
}

export function SalesContract() {
  const SATICI = useSatici()
  useSayfaBasligi('Mesafeli Satış Sözleşmesi | YaylaTadı', 'Mesafeli satış sözleşmesi.')

  return (
    <Duzen ust="Sözleşme" baslik="Mesafeli Satış Sözleşmesi">
      <h2>1. Taraflar</h2>
      <p>
        <strong>Satıcı</strong>
      </p>
      <SaticiBlok />
      <p>
        <strong>Alıcı:</strong> Sipariş sırasında teslimat bilgilerini ve iletişim bilgilerini
        giren kişidir. Bu bilgiler sipariş kaydında yer alır.
      </p>

      <h2>2. Sözleşmenin konusu</h2>
      <p>
        Bu sözleşme, alıcının satıcıya ait internet sitesi üzerinden elektronik ortamda sipariş
        verdiği ürünlerin satışı ve teslimine ilişkin olarak 6502 sayılı Tüketicinin Korunması
        Hakkında Kanun ile Mesafeli Sözleşmeler Yönetmeliği hükümlerine göre tarafların hak ve
        yükümlülüklerini düzenler.
      </p>

      <h2>3. Ürün ve fiyat bilgileri</h2>
      <p>
        Sözleşme konusu ürünlerin türü, adedi, vergiler dahil toplam satış fiyatı ve kargo bedeli
        sipariş özetinde ve sipariş sayfasında gösterilir. Fiyatlar Türk lirası cinsindendir ve
        KDV dahildir. Sipariş onaylandığında özette görünen fiyat geçerlidir.
      </p>

      <h2>4. Ödeme</h2>
      <p>
        Ödeme, kredi veya banka kartıyla, lisanslı bir ödeme kuruluşunun altyapısı üzerinden
        yapılır. Kart bilgileriniz satıcı tarafından işlenmez ve saklanmaz.
      </p>

      <h2>5. Teslimat</h2>
      <p>
        Ürünler alıcının sipariş sırasında bildirdiği adrese
        {dolu(SATICI.kargoFirmasi) ? ` ${SATICI.kargoFirmasi} ile` : ' kargo ile'} teslim edilir.
        {dolu(SATICI.kargoyaVerme) && ` ${SATICI.kargoyaVerme}.`} Teslimat süresi hiçbir hâlde
        yasal azami süre olan otuz günü aşamaz. Alıcı, kargoyu teslim alırken paketi kontrol eder.
        Hasarlı ya da ezik bir paket varsa durumu kargo görevlisine tutanakla belirtmesi ve
        satıcıya bildirmesi gerekir.
      </p>

      <h2>6. Cayma hakkı</h2>
      <p>
        Alıcı, ürünü teslim aldığı tarihten itibaren on dört gün içinde herhangi bir gerekçe
        göstermeksizin ve cezai şart ödemeksizin sözleşmeden cayma hakkına sahiptir. Cayma hakkının
        kullanılması hâlinde satıcı, ürün bedelini ve varsa teslimat masraflarını cayma bildiriminin
        kendisine ulaştığı tarihten itibaren on dört gün içinde, alıcının ödemede kullandığı yöntemle
        iade eder.
      </p>
      <IadeAdimlari />

      <h2>7. Cayma hakkının kullanılamayacağı haller</h2>
      <Istisnalar />

      <h2>8. Ayıplı ürün</h2>
      <p>
        Teslim edilen ürün ayıplı ise alıcı, Tüketicinin Korunması Hakkında Kanun'daki seçimlik
        haklarını (ücretsiz onarım, ürün bedelinin iadesi, ayıp oranında indirim ya da ayıpsız
        misli ile değiştirilmesi) kullanabilir. Bu bildirimler yukarıdaki iletişim bilgilerine
        yapılır.
      </p>

      <h2>9. Uyuşmazlıkların çözümü</h2>
      <p>
        Bu sözleşmeden doğan uyuşmazlıklarda, Ticaret Bakanlığınca her yıl ilan edilen parasal
        sınırlar dahilinde alıcının ya da satıcının yerleşim yerindeki Tüketici Hakem Heyetleri,
        bu sınırları aşan uyuşmazlıklarda Tüketici Mahkemeleri yetkilidir.
      </p>

      <h2>10. Yürürlük</h2>
      <p>
        Alıcı, sipariş sırasında bu sözleşmenin ve ön bilgilendirme formunun içeriğini okuyup
        onayladığını beyan eder. Sözleşme, siparişin oluşturulduğu anda kurulur.
      </p>

      <p>
        <Link to="/on-bilgilendirme">Ön Bilgilendirme Formu</Link> ·{' '}
        <Link to="/iade-teslimat">İade ve Teslimat Koşulları</Link>
      </p>
    </Duzen>
  )
}

export function PreInfo() {
  useSayfaBasligi('Ön Bilgilendirme Formu | YaylaTadı', 'Mesafeli satış ön bilgilendirme formu.')

  return (
    <Duzen ust="Bilgilendirme" baslik="Ön Bilgilendirme Formu">
      <h2>1. Satıcı bilgileri</h2>
      <SaticiBlok />

      <h2>2. Ürünün temel nitelikleri</h2>
      <p>
        Her ürünün adı, açıklaması, içeriği, hacmi ya da ağırlığı ve saklama koşulları ilgili ürün
        sayfasında yer alır. Alıcı siparişi vermeden önce bu bilgileri inceleyebilir.
      </p>

      <h2>3. Fiyat, ödeme ve teslimat</h2>
      <p>
        Ürünün vergiler dahil toplam fiyatı, kargo bedeli ve sipariş toplamı sipariş özetinde
        gösterilir. Ödeme kredi veya banka kartıyla yapılır. Teslimat bilgileri ve süreleri için{' '}
        <Link to="/iade-teslimat">İade ve Teslimat Koşulları</Link> sayfasına bakabilirsiniz.
      </p>

      <h2>4. Cayma hakkı</h2>
      <p>
        Alıcı, ürünü teslim aldığı tarihten itibaren on dört gün içinde herhangi bir gerekçe
        göstermeksizin cayma hakkını kullanabilir.
      </p>
      <IadeAdimlari />
      <Istisnalar />

      <h2>5. Şikâyet ve başvuru yolları</h2>
      <p>
        Şikâyetlerinizi yukarıdaki iletişim bilgilerinden satıcıya iletebilirsiniz. Ayrıca
        Ticaret Bakanlığınca her yıl ilan edilen parasal sınırlar dahilinde Tüketici Hakem
        Heyetlerine ve Tüketici Mahkemelerine başvurabilirsiniz.
      </p>

      <h2>6. Onay</h2>
      <p>
        Alıcı, sipariş sırasında bu formu ve <Link to="/mesafeli-satis">Mesafeli Satış
        Sözleşmesi</Link>'ni okuduğunu ve elektronik ortamda onayladığını beyan eder.
      </p>
    </Duzen>
  )
}

export function ReturnsDelivery() {
  useSayfaBasligi('İade ve Teslimat Koşulları | YaylaTadı', 'Teslimat, iade ve iptal koşulları.')
  const ayar = useSiteSettings()
  const SATICI = saticiOku(ayar)

  const ucret = Number(ayar.shipping_fee)
  const esik = ayar.free_shipping_threshold

  return (
    <Duzen ust="Bilgilendirme" baslik="İade ve Teslimat Koşulları">
      <h2>Teslimat</h2>
      <p>
        Siparişler
        {dolu(SATICI.kargoFirmasi) ? ` ${SATICI.kargoFirmasi} ile` : ' kargo ile'} adresinize
        gönderilir.
        {dolu(SATICI.kargoyaVerme) && ` ${SATICI.kargoyaVerme}.`} Teslimat süresi hiçbir hâlde
        yasal azami süre olan otuz günü aşamaz.
      </p>
      {ayar.yuklendi && (
        <p>
          Kargo ücreti {ucret > 0 ? para(ucret) : 'ücretsizdir'}
          {ucret > 0 && esik != null && ` (${para(esik)} ve üzeri siparişlerde kargo ücretsizdir)`}.
        </p>
      )}
      <p>
        Paketi teslim alırken kontrol etmenizi, hasarlı ya da ezik bir paket varsa kargo
        görevlisine tutanak tutturmanızı ve bize bildirmenizi rica ederiz.
      </p>

      <h2>Cayma ve iade</h2>
      <p>
        Ürünü teslim aldığınız tarihten itibaren on dört gün içinde, herhangi bir gerekçe
        göstermeden cayma hakkınızı kullanabilirsiniz.
      </p>
      <IadeAdimlari />
      <p>
        Ürün bedeli, cayma bildiriminin bize ulaştığı tarihten itibaren on dört gün içinde ödemede
        kullandığınız yöntemle iade edilir. Bankanızın iadeyi hesabınıza yansıtma süresi
        farklılık gösterebilir.
      </p>

      <h2>İade edilemeyecek ürünler</h2>
      <Istisnalar />

      <h2>Ayıplı ya da hasarlı ürün</h2>
      <p>
        Hasarlı, eksik ya da ayıplı bir ürün aldıysanız en kısa sürede
        {dolu(SATICI.eposta) ? ` ${SATICI.eposta} adresine` : ' bize'} sipariş numaranız ve varsa
        fotoğraflarla birlikte bildirin. Tüketici mevzuatındaki seçimlik haklarınız saklıdır.
      </p>

      <h2>Sipariş iptali</h2>
      <p>
        Kargoya verilmemiş siparişlerinizi iptal etmek için bizimle iletişime geçebilirsiniz.
        Kargoya verilmiş siparişlerde cayma ve iade hükümleri geçerlidir.
      </p>

      <h2>İletişim</h2>
      <SaticiBlok />
      <p>
        <Link to="/mesafeli-satis">Mesafeli Satış Sözleşmesi</Link> ·{' '}
        <Link to="/on-bilgilendirme">Ön Bilgilendirme Formu</Link> ·{' '}
        <Link to="/aydinlatma">Aydınlatma Metni</Link>
      </p>
    </Duzen>
  )
}
