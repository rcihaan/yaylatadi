// YaylaTadı yedekleme: tüm tabloları ve görselleri bilgisayarına indirir.
// Çalıştırma (proje klasöründe):  node tools/yedek.mjs
//
// - Yönetici e-posta ve şifreni sorar (hiçbir yere kaydedilmez).
// - Gizli (service_role) anahtar KULLANMAZ. Yönetici oturumunla okur.
// - Yedek, proje klasörünün DIŞINA yazılır ve GitHub'a gitmez (müşteri bilgisi içerir).
import fs from 'node:fs'
import path from 'node:path'
import readline from 'node:readline'
import process from 'node:process'

const TABLOLAR = [
  'products',
  'categories',
  'product_images',
  'banners',
  'site_settings',
  'orders',
  'order_items',
  'contact_messages',
  'admin_users',
]

// ---- .env dosyasından Supabase adresini ve herkese açık anahtarı oku ----
function envOku() {
  const sonuc = {}
  for (const ad of ['.env', '.env.local']) {
    const yol = path.resolve(process.cwd(), ad)
    if (!fs.existsSync(yol)) continue
    for (const satir of fs.readFileSync(yol, 'utf8').split(/\r?\n/)) {
      const m = satir.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)
      if (!m) continue
      sonuc[m[1]] = m[2].replace(/^["']|["']$/g, '')
    }
  }
  return sonuc
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
let gizliYaz = false
const yaz = rl._writeToOutput
rl._writeToOutput = (s) => {
  if (!gizliYaz) return yaz.call(rl, s)
  if (s === '\r\n' || s === '\n') rl.output.write(s)
  else rl.output.write('*')
}

const gelenSatirlar = []
const bekleyenler = []
rl.on('line', (l) => (bekleyenler.length ? bekleyenler.shift()(l) : gelenSatirlar.push(l)))
rl.on('close', () => bekleyenler.splice(0).forEach((k) => k('')))

function sor(soru, gizli = false) {
  process.stdout.write(soru)
  gizliYaz = gizli
  return new Promise((coz) => {
    const bitir = (l) => {
      gizliYaz = false
      coz(l)
    }
    if (gelenSatirlar.length) bitir(gelenSatirlar.shift())
    else bekleyenler.push(bitir)
  })
}

const env = envOku()
const URL_TABAN = (env.VITE_SUPABASE_URL || '').replace(/\/$/, '')
const ANON = env.VITE_SUPABASE_ANON_KEY || ''
if (!URL_TABAN || !ANON) {
  console.error('HATA: .env dosyasında VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY bulunamadı.')
  console.error('Komutu proje klasöründe çalıştırdığından emin ol.')
  process.exit(1)
}

// ---- Giriş ----
const eposta = (await sor('Yönetici e-posta: ')).trim()
const sifre = await sor('Şifre: ', true)
rl.close()

const giris = await fetch(`${URL_TABAN}/auth/v1/token?grant_type=password`, {
  method: 'POST',
  headers: { apikey: ANON, 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: eposta, password: sifre }),
})
if (!giris.ok) {
  console.error('HATA: Giriş yapılamadı. E-posta ya da şifre yanlış olabilir.')
  process.exit(1)
}
const { access_token: token } = await giris.json()
const baslik = { apikey: ANON, Authorization: `Bearer ${token}` }

// ---- Klasör: proje klasörünün bir üstünde YaylaTadi-Yedek/<tarih> ----
const simdi = new Date()
const iki = (n) => String(n).padStart(2, '0')
const damga = `${simdi.getFullYear()}-${iki(simdi.getMonth() + 1)}-${iki(simdi.getDate())}_${iki(simdi.getHours())}${iki(simdi.getMinutes())}`
const hedef = path.resolve(process.cwd(), '..', 'YaylaTadi-Yedek', damga)
fs.mkdirSync(path.join(hedef, 'tablolar'), { recursive: true })
fs.mkdirSync(path.join(hedef, 'gorseller'), { recursive: true })

// ---- Tabloları sayfa sayfa indir ----
const SAYFA = 1000
const tumSatirlar = {}
let hataVar = false

for (const tablo of TABLOLAR) {
  const satirlar = []
  let bas = 0
  for (;;) {
    const yanit = await fetch(`${URL_TABAN}/rest/v1/${tablo}?select=*`, {
      headers: { ...baslik, Range: `${bas}-${bas + SAYFA - 1}` },
    })
    if (!yanit.ok) {
      console.error(`HATA: ${tablo} okunamadı (${yanit.status}).`)
      hataVar = true
      break
    }
    const parca = await yanit.json()
    satirlar.push(...parca)
    if (parca.length < SAYFA) break
    bas += SAYFA
  }
  tumSatirlar[tablo] = satirlar
  fs.writeFileSync(path.join(hedef, 'tablolar', `${tablo}.json`), JSON.stringify(satirlar, null, 2))
  console.log(`  ${tablo}: ${satirlar.length} kayıt`)
}

// ---- Görselleri indir: tablolarda geçen tüm görsel adresleri ----
const adresler = new Set()
const topla = (d) => {
  if (typeof d === 'string' && /^https:\/\/.+\/storage\/v1\/object\/public\//.test(d)) adresler.add(d)
  else if (Array.isArray(d)) d.forEach(topla)
  else if (d && typeof d === 'object') Object.values(d).forEach(topla)
}
topla(tumSatirlar)

let indirilen = 0
let basarisiz = 0
for (const adres of adresler) {
  try {
    const yol = new URL(adres).pathname.split('/object/public/')[1]
    const dosya = decodeURIComponent(yol).replace(/[\\/:*?"<>|]/g, '__')
    const yanit = await fetch(adres)
    if (!yanit.ok) throw new Error(String(yanit.status))
    fs.writeFileSync(path.join(hedef, 'gorseller', dosya), new Uint8Array(await yanit.arrayBuffer()))
    indirilen++
  } catch {
    basarisiz++
    console.error(`  Görsel indirilemedi: ${adres}`)
  }
}
console.log(`  Görseller: ${indirilen} indirildi${basarisiz ? `, ${basarisiz} başarısız` : ''}`)

fs.writeFileSync(
  path.join(hedef, 'BILGI.txt'),
  `YaylaTadı yedeği\nTarih: ${simdi.toISOString()}\nTablolar: ${TABLOLAR.join(', ')}\n` +
    `Bu klasör müşteri bilgisi içerebilir. Güvenli yerde sakla, kimseyle paylaşma, GitHub'a yükleme.\n`
)

console.log(`\n${hataVar ? 'Yedek eksik tamamlandı (yukarıdaki hatalara bak).' : 'Yedek tamam ✓'}`)
console.log(`Konum: ${hedef}`)
