import { useAuth } from '../hooks/useAuth'

function Dashboard() {
  const { oturum, cikisYap } = useAuth()

  return (
    <section className="bolum" style={{ textAlign: 'center' }}>
      <h2>Yönetim Paneli</h2>
      <p style={{ color: 'var(--renk-yazi-soluk)', margin: '12px 0 24px' }}>
        Giriş yapan: {oturum?.user?.email}
      </p>
      <button className="btn btn-ana" style={{ cursor: 'pointer' }} onClick={cikisYap}>
        Çıkış yap
      </button>
    </section>
  )
}

export default Dashboard
