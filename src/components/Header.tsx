import { Link, useNavigate } from 'react-router'
import { signOut } from 'firebase/auth'
import { auth } from '../lib/firebase.ts'
import useAuth from '../features/auth/useAuth.ts'

function Header() {
  const { user } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    // Primero salimos de las páginas protegidas (como /carrito) y luego cerramos sesión
    navigate('/')
    await signOut(auth)
  }

  return (
    <header className="flex items-center gap-4 p-4 bg-second-bg">
      <Link to="/" className="font-bold text-verde">polistyle</Link>
      {/* aquí irá la barra de búsqueda (Karen, S2-08) */}
      <nav className="flex gap-4 ml-auto">
        <Link to="/buscar">Buscar</Link>
        <Link to="/carrito">Carrito</Link>
        {user ? (
          <>
            <span>Hola, {user.displayName || user.email}</span>
            <button type="button" onClick={handleSignOut} className="font-semibold underline">
              Salir
            </button>
          </>
        ) : (
          <Link to="/ingresar">Ingresar</Link>
        )}
      </nav>
    </header>
  )
}

export default Header
