import { createContext } from 'react'
import type { User } from 'firebase/auth'

export interface AuthState {
  user: User | null
  loading: boolean
}

// Valor inicial: todavía no sabemos si hay sesión
const AuthContext = createContext<AuthState>({ user: null, loading: true })

export default AuthContext
