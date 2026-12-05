import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import ProductGrid from './components/ProductGrid.tsx'
import useProducts from './features/catalog/useProducts.ts'
import CategoryChips from './features/search/CategoryChips.tsx'
import SearchBar from './features/search/SearchBar.tsx'
import type { Genero, Tipo } from './types/product.ts'

// Cuántos productos se ven antes de pulsar "Ver más"
const POR_PAGINA = 8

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
  const { products, loading, error } = useProducts()
  const [params] = useSearchParams()
  const genero = leerGenero(params.get('genero'))
  const tipo = leerTipo(params.get('tipo'))

  // Guardamos para qué filtro se pulsó "Ver más"; si cambia el filtro, vuelven a verse 8.
  const filtroActual = `${genero ?? 'todo'}-${tipo ?? 'todo'}`
  const [verTodoEn, setVerTodoEn] = useState<string | null>(null)
  const verTodo = verTodoEn === filtroActual

  const filtrados = products.filter(
    (p) => (genero === null || p.genero === genero) && (tipo === null || p.tipo === tipo),
  )
  const visibles = verTodo ? filtrados : filtrados.slice(0, POR_PAGINA)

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

        {loading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: POR_PAGINA }, (_, i) => (
              <div key={i} className="h-96 animate-pulse rounded-3xl bg-nav-pill" />
            ))}
          </div>
        )}

        {error && (
          <div className="rounded-3xl border border-borders bg-card-bg p-6 text-center">
            <p className="font-medium">{error}</p>
            <p className="mt-1 text-sm text-secondary-color">
              Revisa tu conexión y recarga la página.
            </p>
          </div>
        )}

        {!loading && !error && filtrados.length === 0 && (
          <div className="rounded-3xl border border-borders bg-card-bg p-6 text-center">
            <p className="font-medium">No hay productos para mostrar.</p>
            <Link to="/" className="mt-2 inline-block text-sm text-secondary-color underline">
              Ver todo el catálogo
            </Link>
          </div>
        )}

        {!loading && !error && filtrados.length > 0 && (
          <>
            <ProductGrid products={visibles} />
            {!verTodo && filtrados.length > POR_PAGINA && (
              <button
                type="button"
                onClick={() => setVerTodoEn(filtroActual)}
                className="mx-auto rounded-full border border-borders bg-card-bg px-8 py-3 font-medium hover:bg-nav-pill"
              >
                Ver más ({POR_PAGINA} de {filtrados.length})
              </button>
            )}
          </>
        )}
      </section>
    </div>
  )
}

export default App
