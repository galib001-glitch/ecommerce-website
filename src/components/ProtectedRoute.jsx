import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function RequireAuth({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <p className="text-center py-10">Loading...</p>
  if (!user) return <Navigate to="/login" replace />
  return children
}

export function RequireAdmin({ children }) {
  const { user, isSuperAdmin, loading } = useAuth()
  if (loading) return <p className="text-center py-10">Loading...</p>
  if (!user || !isSuperAdmin) return <Navigate to="/" replace />
  return children
}

export function RequireStaff({ children }) {
  const { user, isStaff, loading } = useAuth()
  if (loading) return <p className="text-center py-10">Loading...</p>
  if (!user || !isStaff) return <Navigate to="/" replace />
  return children
}
