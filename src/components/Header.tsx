import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { signOut } from 'firebase/auth'
import { auth } from '../lib/firebase.ts'
import useAuth from '../features/auth/useAuth.ts'
import useCart from '../features/cart/useCart.ts'

// Opciones de la píldora de navegación (filtro de género del inicio)
const opcionesGenero = [
  { texto: 'Todo', genero: null, enlace: '/' },
  { texto: 'Hombre', genero: 'hombre', enlace: '/?genero=hombre' },
  { texto: 'Mujer', genero: 'mujer', enlace: '/?genero=mujer' },
]

function Header() {
  const { user } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const generoActual = params.get('genero')

  async function handleSignOut() {
    // Primero salimos de las páginas protegidas (como /carrito) y luego cerramos sesión
    navigate('/')
    await signOut(auth)
  }

  return (
    <header className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-borders bg-main-bg px-4 py-4 sm:px-8">
      <Link to="/" className="font-display text-2xl font-bold tracking-tight text-verde">
        poli<span className="text-ambar-oscuro">style</span>
      </Link>

      {/* En móvil la píldora baja a su propia fila */}
      <nav className="order-last flex w-full justify-center rounded-full bg-nav-pill p-1 sm:order-none sm:w-auto">
        {opcionesGenero.map((opcion) => {
          const activa = pathname === '/' && generoActual === opcion.genero
          return (
            <Link
              key={opcion.texto}
              to={opcion.enlace}
              className={`flex-1 rounded-full px-5 py-1.5 text-center text-sm font-medium sm:flex-none ${
                activa ? 'bg-verde text-main-bg' : 'text-secondary-color hover:text-verde'
              }`}
            >
              {opcion.texto}
            </Link>
          )
        })}
      </nav>

      <div className="ml-auto flex items-center gap-4 text-sm">
        {user ? (
          <>
            <span className="hidden max-w-40 truncate sm:inline">
              Hola, {user.displayName || user.email}
            </span>
            <Link to="/mis-pedidos" className="font-semibold hover:underline">
              Mis pedidos
            </Link>
            <button type="button" onClick={handleSignOut} className="font-semibold underline">
              Salir
            </button>
          </>
        ) : (
          <Link to="/ingresar" className="font-semibold hover:underline">
            Ingresar
          </Link>
        )}
        <Link
          to="/carrito"
          aria-label={count > 0 ? `Bolsa, ${count} ${count === 1 ? 'artículo' : 'artículos'}` : 'Bolsa'}
          className="flex items-center gap-2 rounded-full bg-verde px-5 py-2 font-medium text-main-bg hover:opacity-90"
        >
          Bolsa
          {count > 0 && (
            <span className="min-w-6 rounded-full bg-ambar px-1.5 text-center text-xs font-bold leading-6 text-verde">
              {count}
            </span>
          )}
        </Link>
      </div>
    </header>
  )
}

export default Header
