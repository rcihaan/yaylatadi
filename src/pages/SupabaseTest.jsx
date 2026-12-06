import { useEffect, useState } from 'react'
import { qrOlustur, qrIndir, urunBaglantisi } from '../utils/qr'

const TEST_SLUG = 'test-urun-1'

function SupabaseTest() {
  const [qr, setQr] = useState('')

  useEffect(() => {
    qrOlustur(TEST_SLUG, 400).then(setQr)
  }, [])

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', padding: '60px 20px', textAlign: 'center' }}>
      <h1>QR Test</h1>
      <p style={{ margin: '16px 0', wordBreak: 'break-all' }}>
        Bağlantı: <strong>{urunBaglantisi(TEST_SLUG)}</strong>
      </p>
      {qr && <img src={qr} alt="QR" style={{ margin: '0 auto', width: '260px' }} />}
      <button
        className="btn btn-ana"
        style={{ marginTop: '20px', cursor: 'pointer' }}
        onClick={() => qrIndir(TEST_SLUG, 'test-urun-1')}
      >
        PNG indir
      </button>
    </div>
  )
}

export default SupabaseTest
