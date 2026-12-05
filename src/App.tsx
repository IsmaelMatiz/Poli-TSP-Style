import { Link, useSearchParams } from 'react-router'
import ProductGrid, { ProductGridCargando } from './components/ProductGrid.tsx'
import usePaginatedProducts from './features/catalog/usePaginatedProducts.ts'
import CategoryChips from './features/search/CategoryChips.tsx'
import { tituloFiltro } from './lib/categorias.ts'
import { POR_PAGINA } from './lib/products.ts'
import useTitulo from './lib/useTitulo.ts'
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
  // El título dice qué filtro está puesto (género del header y tipo de las tarjetas)
  const filtro = tituloFiltro(genero, tipo)
  useTitulo(filtro)

  // Lleva el mismo filtro a /buscar, donde se puede afinar por precio, talla, etc.
  const paramsBusqueda = new URLSearchParams()
  if (genero) paramsBusqueda.set('genero', genero)
  if (tipo) paramsBusqueda.set('tipo', tipo)
  const enlaceBusqueda = filtro ? `/buscar?${paramsBusqueda}` : '/buscar'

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
      <section className="rounded-[28px] bg-second-bg px-5 py-6 sm:px-10 sm:py-10">
        <h1 className="max-w-xl font-display text-3xl font-bold leading-tight sm:text-5xl">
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

        {/* Filtran la grilla de abajo sin salir del inicio; tocar la activa la quita */}
        <p id="titulo-categorias" className="mb-2 mt-6 text-sm font-medium text-secondary-color">
          Ver en el catálogo de abajo:
        </p>
        <nav aria-labelledby="titulo-categorias" className="grid grid-cols-3 gap-3 sm:gap-4">
          {categorias.map((c) => {
            const activa = tipo === c.tipo
            return (
              <Link
                key={c.tipo}
                to={enlaceCategoria(c.tipo)}
                aria-current={activa ? 'true' : undefined}
                className={`relative flex h-20 min-w-0 items-end justify-center rounded-3xl px-1 pb-4 font-display text-sm font-semibold sm:h-28 sm:justify-start sm:p-5 sm:text-xl ${c.fondo} ${
                  activa ? 'ring-2 ring-verde ring-offset-2 ring-offset-second-bg' : 'hover:brightness-95'
                }`}
              >
                {activa && (
                  <span
                    aria-hidden="true"
                    className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-verde text-xs text-main-bg sm:right-3 sm:top-3"
                  >
                    ✓
                  </span>
                )}
                <span className="truncate">{c.nombre}</span>
              </Link>
            )
          })}
        </nav>
      </section>

      <section className="flex flex-col gap-6" aria-labelledby="titulo-catalogo">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <h2 id="titulo-catalogo" className="font-display text-2xl font-semibold sm:text-3xl">
            {filtro ?? 'Todo el catálogo'}
          </h2>
          <div className="flex flex-wrap gap-2 text-sm">
            {filtro && (
              <Link to="/" className="pildora">
                {genero && tipo ? 'Quitar filtros' : 'Quitar filtro'} <span aria-hidden="true">×</span>
              </Link>
            )}
            <Link to={enlaceBusqueda} className="pildora">
              Más filtros (precio, talla…)
            </Link>
          </div>
        </div>

        {cargando && <ProductGridCargando cantidad={POR_PAGINA} />}

        {!cargando && error && productos.length === 0 && (
          <div role="alert" className="tarjeta-estado mt-0">
            <p className="font-display text-xl font-semibold">{error}</p>
            <p className="text-sm text-secondary-color">Revisa tu conexión e inténtalo de nuevo.</p>
            <button type="button" onClick={reintentar} className="btn-primario mt-4">
              Reintentar
            </button>
          </div>
        )}

        {!cargando && !error && productos.length === 0 && (
          <div className="tarjeta-estado mt-0">
            <p className="font-display text-xl font-semibold">No hay productos en esta categoría.</p>
            <Link to="/" className="btn-primario mt-4">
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
                <button type="button" onClick={reintentar} className="btn-secundario">
                  Reintentar
                </button>
              </div>
            ) : hayMas ? (
              <button
                type="button"
                onClick={cargarMas}
                disabled={cargandoMas}
                aria-busy={cargandoMas}
                className="btn-secundario mx-auto px-8 disabled:cursor-wait"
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
