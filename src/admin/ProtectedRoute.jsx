import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

function ProtectedRoute({ children }) {
  const { admin, yukleniyor } = useAuth()

  if (yukleniyor) {
    return (
      <section className="bolum">
        <p>Yükleniyor...</p>
      </section>
    )
  }

  if (!admin) return <Navigate to="/admin/login" replace />

  return children
}

export default ProtectedRoute
