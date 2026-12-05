import { Link, useSearchParams } from 'react-router'
import ProductGrid from './components/ProductGrid.tsx'
import usePaginatedProducts from './features/catalog/usePaginatedProducts.ts'
import CategoryChips from './features/search/CategoryChips.tsx'
import { POR_PAGINA } from './lib/products.ts'
import SearchBar from './features/search/SearchBar.tsx'
import type { Genero, Tipo } from './types/product.ts'

const categorias: { tipo: Tipo; nombre: string; fondo: string }[] = [
  { tipo: 'camisa', nombre: 'Camisas', fondo: 'bg-cat-shirt' },
  { tipo: 'pantalon', nombre: 'Pantalones', fondo: 'bg-cat-pants' },
  { tipo: 'zapatos', nombre: 'Zapatos', fondo: 'bg-cat-shoes' },
]

// Lee ?genero= y ?tipo= de la URL. Si el valor no es válido, se ignora.
function leerGenero(valor: string | null): Genero | null {
  return valor === 'hombre' || valor === 'mujer' ? valor : null
}

function leerTipo(valor: string | null): Tipo | null {
  return valor === 'camisa' || valor === 'pantalon' || valor === 'zapatos' ? valor : null
}

function App() {
  const [params] = useSearchParams()
  const genero = leerGenero(params.get('genero'))
  const tipo = leerTipo(params.get('tipo'))
  // El filtro se hace en Firestore y se trae de a POR_PAGINA productos.
  const { productos, cargando, cargandoMas, error, hayMas, cargarMas, reintentar } =
    usePaginatedProducts(genero, tipo)

  // Enlace de una categoría: conserva el género elegido y cambia el tipo.
  // Si la categoría ya está activa, el enlace la quita.
  function enlaceCategoria(t: Tipo) {
    const nuevos = new URLSearchParams()
    if (genero) nuevos.set('genero', genero)
    if (tipo !== t) nuevos.set('tipo', t)
    const texto = nuevos.toString()
    return texto ? `/?${texto}` : '/'
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10">
      <section className="rounded-[28px] bg-second-bg px-5 py-8 sm:px-10 sm:py-10">
        <h1 className="max-w-xl font-display text-4xl font-bold leading-tight sm:text-5xl">
          Ropa cómoda para todos los días.
        </h1>
        <p className="mt-3 max-w-xl text-secondary-color">
          Encuentra camisas, pantalones y zapatos para hombre y mujer. Pides en línea y pagas en
          efectivo cuando te llega.
        </p>

        <div className="mt-6 max-w-xl">
          <SearchBar />
        </div>
        <CategoryChips />

        <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-4">
          {categorias.map((c) => (
            <Link
              key={c.tipo}
              to={enlaceCategoria(c.tipo)}
              className={`flex h-24 items-end justify-center rounded-3xl px-1 pb-4 font-display text-sm font-semibold sm:h-28 sm:justify-start sm:p-5 sm:text-xl ${c.fondo} ${
                tipo === c.tipo ? 'ring-2 ring-verde' : 'hover:brightness-95'
              }`}
            >
              {c.nombre}
            </Link>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="font-display text-2xl font-semibold">Lo más nuevo</h2>

        {cargando && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: POR_PAGINA }, (_, i) => (
              <div key={i} className="h-96 animate-pulse rounded-3xl bg-nav-pill" />
            ))}
          </div>
        )}

        {!cargando && error && productos.length === 0 && (
          <div className="rounded-3xl border border-borders bg-card-bg p-6 text-center">
            <p className="font-medium">{error}</p>
            <p className="mt-1 text-sm text-secondary-color">
              Revisa tu conexión e inténtalo de nuevo.
            </p>
            <button
              type="button"
              onClick={reintentar}
              className="mt-4 rounded-full border border-borders bg-second-bg px-6 py-2 font-medium hover:bg-nav-pill"
            >
              Reintentar
            </button>
          </div>
        )}

        {!cargando && !error && productos.length === 0 && (
          <div className="rounded-3xl border border-borders bg-card-bg p-6 text-center">
            <p className="font-medium">No hay productos para mostrar.</p>
            <Link to="/" className="mt-2 inline-block text-sm text-secondary-color underline">
              Ver todo el catálogo
            </Link>
          </div>
        )}

        {!cargando && productos.length > 0 && (
          <>
            <ProductGrid products={productos} />

            {error ? (
              // Falló una página siguiente: se conservan las que ya se ven.
              <div className="mx-auto flex flex-col items-center gap-3 text-center" role="alert">
                <p className="text-sm text-secondary-color">{error}</p>
                <button
                  type="button"
                  onClick={reintentar}
                  className="rounded-full border border-borders bg-card-bg px-8 py-3 font-medium hover:bg-nav-pill"
                >
                  Reintentar
                </button>
              </div>
            ) : hayMas ? (
              <button
                type="button"
                onClick={cargarMas}
                disabled={cargandoMas}
                aria-busy={cargandoMas}
                className="mx-auto flex items-center gap-2 rounded-full border border-borders bg-card-bg px-8 py-3 font-medium hover:bg-nav-pill disabled:cursor-wait disabled:opacity-60"
              >
                {cargandoMas && (
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin rounded-full border-2 border-borders border-t-verde"
                  />
                )}
                {cargandoMas ? 'Cargando…' : 'Cargar más'}
              </button>
            ) : (
              <p className="text-center text-sm text-secondary-color">
                Ya viste todos los productos.
              </p>
            )}
          </>
        )}
      </section>
    </div>
  )
}

export default App
