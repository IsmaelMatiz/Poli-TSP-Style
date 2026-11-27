import { Fragment } from 'react'
import { Link, useSearchParams } from 'react-router'
import ProductGrid from '../../components/ProductGrid.tsx'
import useProducts from '../catalog/useProducts.ts'
import matchProduct from './matchProduct.ts'
import SearchBar from './SearchBar.tsx'

// Panel de la derecha. Los filtros de verdad llegan en S4-04.
function FiltersPanel() {
  return (
    <aside className="hidden h-fit rounded-3xl border border-borders bg-card-bg p-6 md:block">
      <h2 className="font-display text-lg font-semibold">Afinar búsqueda</h2>
      <p className="mt-2 text-sm text-secondary-color">Los filtros llegan pronto.</p>
    </aside>
  )
}

function Browser() {

  const [params] = useSearchParams()
  const q = (params.get('q') ?? '').trim()
  const { products, loading, error } = useProducts()

  // La key hace que el buscador se reinicie con el nuevo texto si cambia la URL
  const buscador = (
    <div className="max-w-2xl">
      <SearchBar key={q} valorInicial={q} />
    </div>
  )

  if (q === '') {
    return (
      <Fragment>
        <div className="mx-auto flex max-w-6xl flex-col gap-6">
          {buscador}
          <div className="rounded-3xl border border-borders bg-card-bg p-6 text-center">
            <h1 className="font-display text-2xl font-semibold">Buscar productos</h1>
            <p className="mt-1 text-secondary-color">Escribe algo para buscar</p>
          </div>
        </div>
      </Fragment>
    )
  }

  const resultados = products.filter((p) => matchProduct(p, q))
  const conteo = resultados.length === 1 ? '1 producto' : `${resultados.length} productos`

  return (
    <Fragment>
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        {buscador}

        <div className="grid gap-8 md:grid-cols-[1fr_16rem]">
          <section className="flex min-w-0 flex-col gap-6">
            <div>
              <h1 className="font-display text-3xl font-semibold">Resultados para «{q}»</h1>
              {!loading && !error && <p className="mt-1 text-secondary-color">{conteo}</p>}
            </div>

            {loading && (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }, (_, i) => (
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

            {!loading && !error && resultados.length === 0 && (
              <div className="rounded-3xl border border-borders bg-card-bg p-8 text-center">
                <p className="font-display text-xl font-semibold">
                  No encontramos productos para «{q}»
                </p>
                <ul className="mt-3 text-sm text-secondary-color">
                  <li>Revisa cómo lo escribiste.</li>
                  <li>Prueba con una palabra más general, como «camisa» o «zapatos».</li>
                  <li>Usa menos palabras.</li>
                </ul>
                <Link
                  to="/"
                  className="mt-5 inline-block rounded-full bg-verde px-6 py-2.5 font-medium text-main-bg hover:opacity-90"
                >
                  Ver todo el catálogo
                </Link>
              </div>
            )}

            {!loading && !error && resultados.length > 0 && <ProductGrid products={resultados} />}
          </section>

          <FiltersPanel />
        </div>
      </div>
    </Fragment>
  )
}

export default Browser
