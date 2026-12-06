import { useAuth } from '../hooks/useAuth'

function AdminSettings() {
  const { oturum } = useAuth()

  return (
    <>
      <h1 className="admin-baslik">Ayarlar</h1>
      <div className="admin-kutu">
        <p><strong>Hesap:</strong> {oturum?.user?.email}</p>
        <p style={{ marginTop: '10px' }}>
          <strong>Site adresi (QR kodlarda kullanılan):</strong>{' '}
          {import.meta.env.VITE_SITE_URL || '(ayarlanmamış)'}
        </p>
      </div>
    </>
  )
}

export default AdminSettings
