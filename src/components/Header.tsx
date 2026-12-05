import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { signOut } from 'firebase/auth'
import { auth } from '../lib/firebase.ts'
import useAuth from '../features/auth/useAuth.ts'
import useCart from '../features/cart/useCart.ts'

// Opciones de la píldora de navegación (filtro de género del inicio)
const opcionesGenero = [
  { texto: 'Todo', genero: null },
  { texto: 'Hombre', genero: 'hombre' },
  { texto: 'Mujer', genero: 'mujer' },
]

// Sin "display": cada uso decide si se ve siempre o solo desde sm
const enlaceTexto = 'min-h-11 items-center rounded-full px-3 font-semibold hover:bg-nav-pill'

interface MenuCuentaProps {
  nombre: string
  onSalir: () => void
}

// En celular no caben "Mis pedidos" y "Salir" junto a la bolsa: van en un menú
function MenuCuenta({ nombre, onSalir }: MenuCuentaProps) {
  const [abierto, setAbierto] = useState(false)
  const contenedor = useRef<HTMLDivElement>(null)

  // Se cierra con Escape o al tocar fuera del menú
  useEffect(() => {
    if (!abierto) return
    function alTocar(e: PointerEvent) {
      if (!contenedor.current?.contains(e.target as Node)) setAbierto(false)
    }
    function alTeclear(e: KeyboardEvent) {
      if (e.key === 'Escape') setAbierto(false)
    }
    document.addEventListener('pointerdown', alTocar)
    document.addEventListener('keydown', alTeclear)
    return () => {
      document.removeEventListener('pointerdown', alTocar)
      document.removeEventListener('keydown', alTeclear)
    }
  }, [abierto])

  return (
    <div ref={contenedor} className="relative sm:hidden">
      <button
        type="button"
        onClick={() => setAbierto(!abierto)}
        aria-expanded={abierto}
        aria-controls="menu-cuenta"
        className={`${enlaceTexto} inline-flex`}
      >
        Cuenta <span aria-hidden="true" className="ml-1 text-xs">{abierto ? '▲' : '▼'}</span>
      </button>
      {abierto && (
        <div
          id="menu-cuenta"
          className="absolute right-0 top-full z-20 mt-2 flex w-56 flex-col gap-1 rounded-3xl border border-borders bg-card-bg p-2 shadow-lg"
        >
          <p className="truncate px-3 py-2 text-secondary-color">Hola, {nombre}</p>
          <Link to="/mis-pedidos" className={`${enlaceTexto} flex`}>
            Mis pedidos
          </Link>
          <button type="button" onClick={onSalir} className={`${enlaceTexto} flex text-left`}>
            Salir
          </button>
        </div>
      )}
    </div>
  )
}

function Header() {
  const { user, loading } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const enInicio = pathname === '/'
  const generoActual = params.get('genero')
  const tipoActual = params.get('tipo')

  async function handleSignOut() {
    // Primero salimos de las páginas protegidas (como /carrito) y luego cerramos sesión
    navigate('/')
    await signOut(auth)
  }

  // En el inicio, cambiar de género conserva la categoría elegida
  function enlaceGenero(genero: string | null) {
    const nuevos = new URLSearchParams()
    if (genero) nuevos.set('genero', genero)
    if (enInicio && tipoActual) nuevos.set('tipo', tipoActual)
    const texto = nuevos.toString()
    return texto ? `/?${texto}` : '/'
  }

  const nombre = user ? user.displayName || user.email || '' : ''

  return (
    <header className="border-b border-borders bg-main-bg px-4 py-3 sm:px-8 sm:py-4">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center font-display text-2xl font-bold tracking-tight text-verde"
        >
          poli<span className="text-ambar-oscuro">style</span>
        </Link>

        {/* En móvil la píldora baja a su propia fila */}
        <nav
          aria-label="Género"
          className="order-last flex w-full justify-center rounded-full bg-nav-pill p-1 sm:order-none sm:w-auto"
        >
          {opcionesGenero.map((opcion) => {
            const activa = enInicio && generoActual === opcion.genero
            return (
              <Link
                key={opcion.texto}
                to={enlaceGenero(opcion.genero)}
                aria-current={activa ? 'page' : undefined}
                className={`flex min-h-11 flex-1 items-center justify-center rounded-full px-5 text-sm font-medium sm:min-h-10 sm:flex-none ${
                  activa ? 'bg-verde text-main-bg' : 'text-secondary-color hover:text-verde'
                }`}
              >
                {opcion.texto}
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1 text-sm sm:gap-2">
          {/* Mientras se sabe si hay sesión no se muestra "Ingresar" para no parpadear */}
          {loading ? null : user ? (
            <>
              <span className="hidden max-w-40 truncate px-2 lg:inline">Hola, {nombre}</span>
              <Link to="/mis-pedidos" className={`${enlaceTexto} hidden sm:inline-flex`}>
                Mis pedidos
              </Link>
              <button type="button" onClick={handleSignOut} className={`${enlaceTexto} hidden sm:inline-flex`}>
                Salir
              </button>
              {/* key: el menú se cierra solo al cambiar de página */}
              <MenuCuenta key={pathname} nombre={nombre} onSalir={handleSignOut} />
            </>
          ) : (
            <Link to="/ingresar" className={`${enlaceTexto} inline-flex`}>
              Ingresar
            </Link>
          )}
          <Link
            to="/carrito"
            aria-label={count > 0 ? `Bolsa, ${count} ${count === 1 ? 'artículo' : 'artículos'}` : 'Bolsa'}
            className="ml-1 flex min-h-11 items-center gap-2 rounded-full bg-verde px-5 font-medium text-main-bg hover:bg-secondary-color"
          >
            Bolsa
            {count > 0 && (
              <span className="min-w-6 rounded-full bg-ambar px-1.5 text-center text-xs font-bold leading-6 text-verde">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  )
}

export default Header
