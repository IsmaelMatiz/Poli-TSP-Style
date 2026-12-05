import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import Cargando from '../../components/Cargando.tsx'
import useAuth from './useAuth.ts'

interface ProtectedRouteProps {
  children: ReactNode
}

function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <Cargando texto="Cargando..." />
  }

  if (!user) {
    // Guardamos de dónde venía para devolverlo allí después de ingresar
    return <Navigate to="/ingresar" replace state={{ from: location }} />
  }

  return children
}

export default ProtectedRoute
