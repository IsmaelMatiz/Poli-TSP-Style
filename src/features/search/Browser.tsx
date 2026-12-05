import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import ProductGrid from '../../components/ProductGrid.tsx'
import { formatPrice } from '../../lib/format.ts'
import type { Genero, Tipo } from '../../types/product.ts'
import useProducts from '../catalog/useProducts.ts'
import {
  contarFiltros,
  filtrarProductos,
  filtrosAParams,
  filtrosVacios,
  leerFiltros,
  ordenes,
  tallasDisponibles,
  type Filtros,
  type Orden,
} from './filterProducts.ts'
import SearchBar from './SearchBar.tsx'

const opcionesGenero: { valor: Genero | null; texto: string }[] = [
  { valor: null, texto: 'Todos' },
  { valor: 'hombre', texto: 'Hombre' },
  { valor: 'mujer', texto: 'Mujer' },
]

const opcionesTipo: { valor: Tipo | null; texto: string }[] = [
  { valor: null, texto: 'Todos' },
  { valor: 'camisa', texto: 'Camisas' },
  { valor: 'pantalon', texto: 'Pantalones' },
  { valor: 'zapatos', texto: 'Zapatos' },
]

function clasePildora(activa: boolean) {
  return (
    'rounded-full border px-4 py-1.5 text-sm font-medium transition ' +
    (activa ? 'border-verde bg-verde text-main-bg' : 'border-borders bg-card-bg hover:border-verde')
  )
}

// Un grupo de píldoras donde solo una puede estar elegida
function GrupoPildoras<T extends string | null>({
  titulo,
  opciones,
  elegida,
  onElegir,
}: {
  titulo: string
  opciones: { valor: T; texto: string }[]
  elegida: T
  onElegir: (valor: T) => void
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{titulo}</legend>
      <div className="flex flex-wrap gap-2">
        {opciones.map((o) => (
          <button
            key={o.texto}
            type="button"
            aria-pressed={o.valor === elegida}
            onClick={() => onElegir(o.valor)}
            className={clasePildora(o.valor === elegida)}
          >
            {o.texto}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

// El precio se aplica con el botón y no en cada tecla, para no llenar el historial
function FormPrecio({
  min,
  max,
  onAplicar,
}: {
  min: number | null
  max: number | null
  onAplicar: (min: number | null, max: number | null) => void
}) {
  const [desde, setDesde] = useState(min === null ? '' : String(min))
  const [hasta, setHasta] = useState(max === null ? '' : String(max))

  function aNumero(texto: string): number | null {
    const limpio = texto.replace(/\D/g, '')
    return limpio === '' ? null : Number(limpio)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    let a = aNumero(desde)
    let b = aNumero(hasta)
    if (a !== null && b !== null && a > b) [a, b] = [b, a]
    onAplicar(a, b)
  }

  const claseCampo =
    'w-full min-w-0 rounded-full border border-borders bg-card-bg px-3 py-1.5 text-sm outline-none focus:border-verde focus:ring-2 focus:ring-verde/20'

  return (
    <form onSubmit={handleSubmit}>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Precio (COP)</legend>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="precio-min">
            Precio mínimo
          </label>
          <input
            id="precio-min"
            inputMode="numeric"
            placeholder="Mín."
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
            className={claseCampo}
          />
          <span className="text-secondary-color">–</span>
          <label className="sr-only" htmlFor="precio-max">
            Precio máximo
          </label>
          <input
            id="precio-max"
            inputMode="numeric"
            placeholder="Máx."
            value={hasta}
            onChange={(e) => setHasta(e.target.value)}
            className={claseCampo}
          />
        </div>
        <button
          type="submit"
          className="mt-2 w-full rounded-full border border-borders bg-nav-pill py-1.5 text-sm font-medium hover:border-verde"
        >
          Aplicar precio
        </button>
      </fieldset>
    </form>
  )
}

interface PanelProps {
  filtros: Filtros
  tallas: string[]
  abierto: boolean
  cambiar: (cambios: Partial<Filtros>) => void
  limpiar: () => void
}

// En escritorio va a la derecha; en celular se abre con el botón "Filtros"
function FiltersPanel({ filtros, tallas, abierto, cambiar, limpiar }: PanelProps) {
  return (
    <aside
      id="panel-filtros"
      className={`${abierto ? 'flex' : 'hidden'} order-first h-fit flex-col gap-5 rounded-3xl border border-borders bg-card-bg p-6 md:order-none md:flex`}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-semibold">Afinar búsqueda</h2>
        {contarFiltros(filtros) > 0 && (
          <button type="button" onClick={limpiar} className="text-sm font-medium underline">
            Limpiar filtros
          </button>
        )}
      </div>

      <GrupoPildoras
        titulo="Género"
        opciones={opcionesGenero}
        elegida={filtros.genero}
        onElegir={(genero) => cambiar({ genero })}
      />
      <GrupoPildoras
        titulo="Tipo"
        opciones={opcionesTipo}
        elegida={filtros.tipo}
        onElegir={(tipo) => cambiar({ tipo })}
      />

      {/* La key reinicia los campos cuando el precio cambia desde la URL (atrás, limpiar) */}
      <FormPrecio
        key={`${filtros.min}-${filtros.max}`}
        min={filtros.min}
        max={filtros.max}
        onAplicar={(min, max) => cambiar({ min, max })}
      />

      {tallas.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Talla</legend>
          <div className="flex flex-wrap gap-2">
            {tallas.map((talla) => {
              const elegida = talla === filtros.talla
              return (
                <button
                  key={talla}
                  type="button"
                  aria-pressed={elegida}
                  // Pulsar la talla elegida la quita
                  onClick={() => cambiar({ talla: elegida ? null : talla })}
                  className={`min-w-11 ${clasePildora(elegida)}`}
                >
                  {talla}
                </button>
              )
            })}
          </div>
        </fieldset>
      )}

      <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          checked={filtros.disponible}
          onChange={(e) => cambiar({ disponible: e.target.checked })}
          className="size-4 accent-verde"
        />
        Solo disponibles
      </label>
    </aside>
  )
}

// Píldoras con los filtros puestos, cada una se puede quitar por separado
function FiltrosActivos({ filtros, cambiar }: Pick<PanelProps, 'filtros' | 'cambiar'>) {
  const activos: { texto: string; quitar: Partial<Filtros> }[] = []
  const genero = opcionesGenero.find((o) => o.valor === filtros.genero)
  const tipo = opcionesTipo.find((o) => o.valor === filtros.tipo)
  if (filtros.genero && genero) activos.push({ texto: genero.texto, quitar: { genero: null } })
  if (filtros.tipo && tipo) activos.push({ texto: tipo.texto, quitar: { tipo: null } })
  if (filtros.min !== null) activos.push({ texto: `Desde ${formatPrice(filtros.min)}`, quitar: { min: null } })
  if (filtros.max !== null) activos.push({ texto: `Hasta ${formatPrice(filtros.max)}`, quitar: { max: null } })
  if (filtros.talla) activos.push({ texto: `Talla ${filtros.talla}`, quitar: { talla: null } })
  if (filtros.disponible) activos.push({ texto: 'Solo disponibles', quitar: { disponible: false } })

  if (activos.length === 0) return null

  return (
    <ul className="flex flex-wrap gap-2">
      {activos.map((a) => (
        <li key={a.texto}>
          <button
            type="button"
            onClick={() => cambiar(a.quitar)}
            aria-label={`Quitar filtro ${a.texto}`}
            className="flex items-center gap-1.5 rounded-full bg-nav-pill px-3 py-1 text-sm font-medium hover:bg-second-bg"
          >
            {a.texto}
            <span aria-hidden="true">×</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

function Browser() {
  const [params, setParams] = useSearchParams()
  const { products, loading, error } = useProducts()
  const [panelAbierto, setPanelAbierto] = useState(false)

  const tallas = tallasDisponibles(products)
  const leidos = leerFiltros(params)
  // Una talla que no existe en el catálogo se ignora (solo se sabe cuando ya cargó)
  const filtros: Filtros = {
    ...leidos,
    talla: loading || (leidos.talla && tallas.includes(leidos.talla)) ? leidos.talla : null,
  }
  const { q } = filtros
  const cantidadFiltros = contarFiltros(filtros)

  // Cada cambio va a la URL (con historial), así se puede compartir y volver atrás
  function cambiar(cambios: Partial<Filtros>) {
    setParams(filtrosAParams({ ...filtros, ...cambios }))
  }

  // Quita los filtros pero deja el texto buscado y el orden
  function limpiar() {
    setParams(filtrosAParams({ ...filtrosVacios, q, orden: filtros.orden }))
  }

  const resultados = filtrarProductos(products, filtros)
  const conteo = resultados.length === 1 ? '1 producto' : `${resultados.length} productos`
  // Para el estado vacío: cuántos habría quitando los filtros
  const sinFiltros = filtrarProductos(products, { ...filtrosVacios, q }).length

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      {/* La key hace que el buscador se reinicie con el nuevo texto si cambia la URL */}
      <div className="max-w-2xl">
        <SearchBar key={q} valorInicial={q} alBuscar={(texto) => cambiar({ q: texto })} />
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">
            {q ? `Resultados para «${q}»` : 'Todo el catálogo'}
          </h1>
          {!loading && !error && (
            <p className="mt-1 text-secondary-color" aria-live="polite">
              {conteo}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPanelAbierto(!panelAbierto)}
            aria-expanded={panelAbierto}
            aria-controls="panel-filtros"
            className="rounded-full border border-borders bg-card-bg px-4 py-2 text-sm font-medium hover:border-verde md:hidden"
          >
            Filtros{cantidadFiltros > 0 && ` (${cantidadFiltros})`}
          </button>
          <label htmlFor="orden" className="sr-only">
            Ordenar por
          </label>
          <select
            id="orden"
            value={filtros.orden}
            onChange={(e) => cambiar({ orden: e.target.value as Orden })}
            className="rounded-full border border-borders bg-card-bg px-4 py-2 text-sm font-medium outline-none focus:border-verde"
          >
            {ordenes.map((o) => (
              <option key={o.valor} value={o.valor}>
                {o.texto}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_17rem] md:gap-8">
        <section className="flex min-w-0 flex-col gap-5">
          <FiltrosActivos filtros={filtros} cambiar={cambiar} />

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
                {q === '' || (cantidadFiltros > 0 && sinFiltros > 0)
                  ? 'Ningún producto cumple estos filtros'
                  : `No encontramos productos para «${q}»`}
              </p>
              <ul className="mt-3 text-sm text-secondary-color">
                {cantidadFiltros > 0 && sinFiltros > 0 && (
                  <li>
                    {sinFiltros === 1 ? 'Hay 1 producto' : `Hay ${sinFiltros} productos`}
                    {q ? ` para «${q}»` : ''} sin filtros. Quita alguno o amplía el rango de
                    precio.
                  </li>
                )}
                {q && sinFiltros === 0 && (
                  <>
                    <li>Revisa cómo lo escribiste.</li>
                    <li>Prueba con una palabra más general, como «camisa» o «zapatos».</li>
                  </>
                )}
              </ul>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {cantidadFiltros > 0 && (
                  <button
                    type="button"
                    onClick={limpiar}
                    className="rounded-full bg-ambar px-6 py-2.5 font-semibold text-verde hover:bg-ambar-oscuro"
                  >
                    Limpiar filtros
                  </button>
                )}
                <Link
                  to="/buscar"
                  className="rounded-full bg-verde px-6 py-2.5 font-medium text-main-bg hover:opacity-90"
                >
                  Ver todo el catálogo
                </Link>
              </div>
            </div>
          )}

          {!loading && !error && resultados.length > 0 && <ProductGrid products={resultados} />}
        </section>

        <FiltersPanel
          filtros={filtros}
          tallas={tallas}
          abierto={panelAbierto}
          cambiar={cambiar}
          limpiar={limpiar}
        />
      </div>
    </div>
  )
}

export default Browser
