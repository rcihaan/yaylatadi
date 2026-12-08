import { Link } from 'react-router-dom'
import { useSayfaBasligi } from '../hooks/useSayfaBasligi'
import './About.css'

const BOLUMLER = [
  {
    no: '01',
    baslik: 'Yaklaşımımız',
    metin:
      'YaylaTadı, doğanın sunduğu çeşitliliği ve geleneksel üretim anlayışını aynı çatı altında buluşturan bir markadır. Ürünlerimizi sade, açık ve dürüst bir dille tanıtmayı önemsiyoruz.',
  },
  {
    no: '02',
    baslik: 'Doğal ürünlere bakışımız',
    metin:
      'Meyveler, bitkiler ve doğanın sunduğu hammaddeler bizim için ilham kaynağıdır. Her ürünün kendi karakterini ve hikâyesini ön plana çıkarmak istiyoruz.',
  },
  {
    no: '03',
    baslik: 'Geleneksel üretim anlayışı',
    metin:
      'Geleneksel yöntemlerden ilham alan, özenle hazırlanan ürünler sunmayı hedefliyoruz. Acele etmeden, her ürüne hak ettiği özeni göstermeye çalışıyoruz.',
  },
  {
    no: '04',
    baslik: 'Ürün çeşitliliği',
    metin:
      'Yolculuğumuz fermente sirkelerle başlıyor. Zamanla bitkisel çaylar, doğal bakım ürünleri ve geleneksel doğal ürünlerle seçkimizi genişletmeyi planlıyoruz.',
  },
  {
    no: '05',
    baslik: 'Gelecek hedeflerimiz',
    metin:
      'Kataloğumuzu büyütürken aynı özeni ve sadeliği korumak, müşterilerimizin ürünlerimiz hakkında kolayca bilgi alabilmesini sağlamak istiyoruz.',
  },
]

function About() {
  useSayfaBasligi(
    'Hakkımızda | YaylaTadı',
    "YaylaTadı'nın yaklaşımı, doğal ürünlere bakışı ve geleneksel üretim anlayışı."
  )

  return (
    <>
      <header className="sayfa-ust">
        <div className="sayfa-ust-ic">
          <span className="kucuk-ust">Hakkımızda</span>
          <h1>YaylaTadı'nın Doğal Dünyasına Hoş Geldiniz.</h1>
        </div>
      </header>

      <section className="bolum">
        <div className="hakkimizda-liste">
          {BOLUMLER.map((b) => (
            <article className="hakkimizda-oge" key={b.no}>
              <span className="hakkimizda-no">{b.no}</span>
              <div>
                <h2>{b.baslik}</h2>
                <p>{b.metin}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="kapanis">
        <div className="kapanis-ic">
          <h2>Ürünlerimizi keşfedin.</h2>
          <p>Seçkimize göz atın ya da sorularınız için bizimle iletişime geçin.</p>
          <div className="hero-butonlar" style={{ justifyContent: 'center' }}>
            <Link to="/urunler" className="btn btn-ana">Ürünlere Göz Atın</Link>
            <Link to="/iletisim" className="btn btn-ikinci">İletişime Geçin</Link>
          </div>
        </div>
      </section>
    </>
  )
}

export default About
