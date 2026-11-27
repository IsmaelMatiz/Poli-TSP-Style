import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import useAuth from './useAuth.ts'

interface ProtectedRouteProps {
  children: ReactNode
}

function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <p className="p-8 text-center text-secondary-color">Cargando...</p>
  }

  if (!user) {
    // Guardamos de dónde venía para devolverlo allí después de ingresar
    return <Navigate to="/ingresar" replace state={{ from: location }} />
  }

  return children
}

export default ProtectedRoute
