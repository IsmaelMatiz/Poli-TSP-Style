import { useState } from 'react'
import { Link } from 'react-router'
import { formatPrice } from '../../lib/format.ts'
import useTitulo from '../../lib/useTitulo.ts'
import type { EstadoPedido, Order } from '../../types/order.ts'
import useMisPedidos from './useMisPedidos.ts'

const formatoFecha = new Intl.DateTimeFormat('es-CO', {
  dateStyle: 'long',
  timeStyle: 'short',
})

// Texto y colores del badge de cada estado
const estados: Record<EstadoPedido, { texto: string; clases: string }> = {
  pendiente: { texto: 'Pendiente', clases: 'bg-ambar/20 text-ambar-oscuro' },
  enviado: { texto: 'Enviado', clases: 'bg-cat-shoes text-verde' },
  entregado: { texto: 'Entregado', clases: 'bg-verde text-main-bg' },
  cancelado: { texto: 'Cancelado', clases: 'bg-nav-pill text-secondary-color' },
}

// Cuántas miniaturas mostrar en la tarjeta cerrada
const MAXIMO_MINIATURAS = 4

// Recién creado, creadoEn puede venir null por un instante
function fechaDe(pedido: Order) {
  return pedido.creadoEn ? formatoFecha.format(pedido.creadoEn.toDate()) : 'Hace un momento'
}

// Los ids automáticos son largos: mostramos solo el inicio
function numeroCorto(id: string) {
  return id.slice(0, 8).toUpperCase()
}

function MisPedidos() {
  const { pedidos, loading, error, reintentar } = useMisPedidos()
  // Ids de los pedidos que tienen el detalle abierto
  const [abiertos, setAbiertos] = useState<Set<string>>(new Set())
  useTitulo('Mis pedidos')

  function alternar(id: string) {
    setAbiertos((actuales) => {
      const siguientes = new Set(actuales)
      if (siguientes.has(id)) siguientes.delete(id)
      else siguientes.add(id)
      return siguientes
    })
  }

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-3xl py-4" aria-busy="true">
        <h1 className="mb-6 font-display text-3xl font-semibold">Mis pedidos</h1>
        <p className="sr-only">Cargando tus pedidos...</p>
        <ul className="flex flex-col gap-4">
          {[0, 1, 2].map((n) => (
            <li key={n} className="animate-pulse rounded-3xl border border-borders bg-card-bg p-5">
              <div className="h-4 w-1/3 rounded-full bg-second-bg" />
              <div className="mt-3 h-3 w-1/4 rounded-full bg-nav-pill" />
              <div className="mt-4 flex gap-2">
                <div className="h-14 w-12 rounded-xl bg-second-bg" />
                <div className="h-14 w-12 rounded-xl bg-second-bg" />
              </div>
            </li>
          ))}
        </ul>
      </section>
    )
  }

  if (error) {
    return (
      <section className="mx-auto mt-8 w-full max-w-md rounded-[28px] border border-borders bg-card-bg p-8 text-center">
        <h1 className="font-display text-2xl font-semibold">Mis pedidos</h1>
        <p role="alert" className="mt-2 text-secondary-color">{error}</p>
        <button
          type="button"
          onClick={reintentar}
          className="mt-6 rounded-full bg-ambar px-6 py-3 font-semibold text-verde hover:bg-ambar-oscuro"
        >
          Reintentar
        </button>
      </section>
    )
  }

  if (pedidos.length === 0) {
    return (
      <section className="mx-auto mt-8 w-full max-w-md rounded-[28px] border border-borders bg-card-bg p-8 text-center">
        <h1 className="font-display text-2xl font-semibold">Aún no tienes pedidos</h1>
        <p className="mt-2 text-secondary-color">Cuando compres algo, lo verás aquí.</p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-full bg-verde px-6 py-3 font-semibold text-main-bg hover:opacity-90"
        >
          Ver el catálogo
        </Link>
      </section>
    )
  }

  return (
    <section className="mx-auto w-full max-w-3xl py-4">
      <h1 className="mb-6 font-display text-3xl font-semibold">Mis pedidos</h1>

      <ul className="flex flex-col gap-4">
        {pedidos.map((pedido) => {
          const abierto = abiertos.has(pedido.id)
          const estado = estados[pedido.estado] ?? estados.pendiente
          const articulos = pedido.items.reduce((suma, item) => suma + item.cantidad, 0)
          const sobrantes = pedido.items.length - MAXIMO_MINIATURAS
          const idDetalle = `detalle-${pedido.id}`

          return (
            <li key={pedido.id} className="rounded-3xl border border-borders bg-card-bg p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-semibold">Pedido #{numeroCorto(pedido.id)}</p>
                  <p className="text-sm text-secondary-color">{fechaDe(pedido)}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${estado.clases}`}>
                  {estado.texto}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  {pedido.items.slice(0, MAXIMO_MINIATURAS).map((item) => (
                    <img
                      key={`${item.productId}-${item.talla}`}
                      src={item.imagen}
                      alt={item.nombre}
                      className="h-14 w-12 rounded-xl bg-second-bg object-cover"
                    />
                  ))}
                  {sobrantes > 0 && (
                    <span className="flex h-14 w-12 items-center justify-center rounded-xl bg-nav-pill text-sm font-semibold">
                      +{sobrantes}
                    </span>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-sm text-secondary-color">
                    {articulos} {articulos === 1 ? 'artículo' : 'artículos'}
                  </p>
                  <p className="font-display text-xl font-semibold">{formatPrice(pedido.total)}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => alternar(pedido.id)}
                aria-expanded={abierto}
                aria-controls={idDetalle}
                className="mt-4 text-sm font-semibold underline hover:text-ambar-oscuro"
              >
                {abierto ? 'Ocultar detalle' : 'Ver detalle'}
              </button>

              {abierto && (
                <div id={idDetalle} className="mt-4 grid gap-4 border-t border-borders pt-4 sm:grid-cols-2">
                  <ul className="flex flex-col gap-3">
                    {pedido.items.map((item) => (
                      <li key={`${item.productId}-${item.talla}`} className="flex gap-3">
                        <Link to={`/producto/${item.productId}`} className="shrink-0">
                          <img
                            src={item.imagen}
                            alt={item.nombre}
                            className="h-20 w-16 rounded-2xl bg-second-bg object-cover"
                          />
                        </Link>
                        <div className="text-sm">
                          <Link to={`/producto/${item.productId}`} className="font-semibold hover:underline">
                            {item.nombre}
                          </Link>
                          <p className="text-secondary-color">
                            Talla: {item.talla} · Cantidad: {item.cantidad}
                          </p>
                          <p>{formatPrice(item.precio * item.cantidad)}</p>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-col gap-3 text-sm">
                    <div className="rounded-2xl bg-second-bg px-4 py-3">
                      <h2 className="font-display font-semibold">Envío a Bogotá</h2>
                      <p className="mt-1">{pedido.envio.nombre}</p>
                      <p>{pedido.envio.telefono}</p>
                      <p>
                        {pedido.envio.direccion}, {pedido.envio.barrio}
                      </p>
                      {pedido.envio.indicaciones && (
                        <p className="text-secondary-color">{pedido.envio.indicaciones}</p>
                      )}
                    </div>
                    <p className="rounded-2xl bg-nav-pill px-4 py-3">
                      <span className="font-semibold">Pago contra entrega</span> en efectivo
                    </p>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default MisPedidos
