import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import ProductGrid, { ProductGridCargando } from '../../components/ProductGrid.tsx'
import { tituloFiltro } from '../../lib/categorias.ts'
import { formatPrice } from '../../lib/format.ts'
import useTitulo from '../../lib/useTitulo.ts'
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
  return activa ? 'pildora pildora-activa' : 'pildora'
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
    'min-h-11 w-full min-w-0 rounded-full border border-borders bg-card-bg px-3 text-sm outline-none focus:border-verde focus:ring-2 focus:ring-verde/20'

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
        <button type="submit" className="btn-secundario mt-2 w-full text-sm">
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
  conteo: string
  cambiar: (cambios: Partial<Filtros>) => void
  limpiar: () => void
  cerrar: () => void
}

// En escritorio va a la derecha; en celular y tablet se abre con el botón "Filtros"
function FiltersPanel({ filtros, tallas, abierto, conteo, cambiar, limpiar, cerrar }: PanelProps) {
  return (
    <aside
      id="panel-filtros"
      aria-label="Filtros"
      className={`${abierto ? 'flex' : 'hidden'} order-first h-fit flex-col gap-5 rounded-3xl border border-borders bg-card-bg p-5 sm:p-6 lg:order-none lg:flex`}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-semibold">Afinar búsqueda</h2>
        {contarFiltros(filtros) > 0 && (
          <button
            type="button"
            onClick={limpiar}
            className="min-h-11 rounded-full px-2 text-sm font-medium underline hover:bg-nav-pill"
          >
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

      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium">
        <input
          type="checkbox"
          checked={filtros.disponible}
          onChange={(e) => cambiar({ disponible: e.target.checked })}
          className="size-5 accent-verde"
        />
        Solo disponibles
      </label>

      {/* En celular el panel tapa los resultados: este botón lo cierra */}
      <button type="button" onClick={cerrar} className="btn-primario w-full lg:hidden">
        Ver {conteo}
      </button>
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
            className="pildora border-transparent bg-nav-pill hover:bg-second-bg"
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

  // Sin texto buscado, el título dice el género y tipo elegidos
  const filtro = tituloFiltro(filtros.genero, filtros.tipo)
  useTitulo(q ? `Buscar «${q}»` : (filtro ?? 'Catálogo'))

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      {/* La key hace que el buscador se reinicie con el nuevo texto si cambia la URL */}
      <div className="max-w-2xl">
        <SearchBar key={q} valorInicial={q} alBuscar={(texto) => cambiar({ q: texto })} />
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="break-words font-display text-3xl font-semibold">
            {q ? `Resultados para «${q}»` : (filtro ?? 'Todo el catálogo')}
          </h1>
          {!loading && !error && (
            <p className="mt-1 text-secondary-color" aria-live="polite">
              {conteo}
            </p>
          )}
        </div>

        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setPanelAbierto(!panelAbierto)}
            aria-expanded={panelAbierto}
            aria-controls="panel-filtros"
            className="pildora lg:hidden"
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
            className="min-h-11 min-w-0 rounded-full border border-borders bg-card-bg px-4 text-sm font-medium outline-none focus:border-verde focus:ring-2 focus:ring-verde/20"
          >
            {ordenes.map((o) => (
              <option key={o.valor} value={o.valor}>
                {o.texto}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_17rem] lg:gap-8">
        <section className="flex min-w-0 flex-col gap-5">
          <FiltrosActivos filtros={filtros} cambiar={cambiar} />

          {loading && <ProductGridCargando cantidad={6} />}

          {error && (
            <div role="alert" className="tarjeta-estado mt-0">
              <p className="font-display text-xl font-semibold">{error}</p>
              <p className="text-sm text-secondary-color">Revisa tu conexión e inténtalo de nuevo.</p>
              <button type="button" onClick={() => window.location.reload()} className="btn-primario mt-4">
                Reintentar
              </button>
            </div>
          )}

          {!loading && !error && resultados.length === 0 && (
            <div className="tarjeta-estado mt-0 max-w-none">
              <p className="font-display text-xl font-semibold">
                {q === '' || (cantidadFiltros > 0 && sinFiltros > 0)
                  ? 'Ningún producto cumple estos filtros'
                  : `No encontramos productos para «${q}»`}
              </p>
              <ul className="text-sm text-secondary-color">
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
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                {cantidadFiltros > 0 && (
                  <button type="button" onClick={limpiar} className="btn-primario">
                    Limpiar filtros
                  </button>
                )}
                <Link to="/buscar" className="btn-secundario">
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
          conteo={conteo}
          cambiar={cambiar}
          limpiar={limpiar}
          cerrar={() => setPanelAbierto(false)}
        />
      </div>
    </div>
  )
}

export default Browser
