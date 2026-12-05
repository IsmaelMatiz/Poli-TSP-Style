import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { formatPrice } from '../../lib/format.ts'
import type { Order } from '../../types/order.ts'
import { getPedido } from './orderService.ts'

interface Resultado {
  id: string // id del pedido al que corresponde este resultado
  pedido: Order | null
  error: string
}

const tarjeta = 'mx-auto mt-8 w-full max-w-md rounded-[28px] border border-borders bg-card-bg p-8 text-center'

function OrderConfirmation() {
  const { id = '' } = useParams<{ id: string }>()
  const [resultado, setResultado] = useState<Resultado | null>(null)

  useEffect(() => {
    document.title = 'Pedido recibido · PoliStyle'
    return () => {
      document.title = 'PoliStyle'
    }
  }, [])

  useEffect(() => {
    let vigente = true
    getPedido(id)
      .then((pedido) => {
        if (vigente) setResultado({ id, pedido, error: '' })
      })
      .catch((err: unknown) => {
        console.error(err)
        // Las reglas niegan leer pedidos ajenos: se ve igual que uno que no existe
        if (vigente) setResultado({ id, pedido: null, error: 'No pudimos cargar este pedido.' })
      })
    return () => {
      vigente = false
    }
  }, [id])

  if (resultado === null || resultado.id !== id) {
    return <p className="p-8 text-center text-secondary-color">Cargando tu pedido...</p>
  }

  const { pedido, error } = resultado
  if (!pedido) {
    return (
      <section className={tarjeta}>
        <h1 className="font-display text-xl font-semibold">{error || 'Este pedido no existe'}</h1>
        <Link
          to="/"
          className="mt-6 inline-block rounded-full bg-verde px-6 py-3 font-semibold text-main-bg hover:opacity-90"
        >
          Ver el catálogo
        </Link>
      </section>
    )
  }

  const count = pedido.items.reduce((total, item) => total + item.cantidad, 0)

  return (
    <section className="mx-auto w-full max-w-2xl py-4">
      <div className="rounded-[28px] border border-borders bg-card-bg p-8 text-center">
        <p aria-hidden="true" className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-second-bg text-2xl text-verde">
          ✓
        </p>
        <h1 className="mt-4 font-display text-3xl font-semibold">¡Pedido recibido!</h1>
        <p className="mt-2 text-secondary-color">
          Número de pedido: <span className="font-mono font-semibold text-verde">{pedido.id}</span>
        </p>
        <p className="mx-auto mt-4 max-w-md rounded-2xl bg-second-bg px-4 py-3 text-sm">
          Te llevaremos el pedido a {pedido.envio.direccion}, {pedido.envio.barrio} (Bogotá).
          Pagas {formatPrice(pedido.total)} en efectivo cuando lo recibas.
        </p>
      </div>

      <div className="mt-6 rounded-3xl border border-borders bg-card-bg p-6">
        <h2 className="font-display text-xl font-semibold">Resumen</h2>
        <ul className="mt-4 flex flex-col gap-3">
          {pedido.items.map((item) => (
            <li key={`${item.productId}-${item.talla}`} className="flex gap-3">
              <img src={item.imagen} alt="" className="h-16 w-14 shrink-0 rounded-xl bg-second-bg object-cover" />
              <div className="flex-1 text-sm">
                <p className="font-semibold leading-tight">{item.nombre}</p>
                <p className="text-secondary-color">
                  Talla {item.talla} · {item.cantidad} × {formatPrice(item.precio)}
                </p>
              </div>
              <p className="text-sm font-semibold">{formatPrice(item.precio * item.cantidad)}</p>
            </li>
          ))}
        </ul>

        <dl className="mt-4 flex flex-col gap-2 border-t border-borders pt-4 text-sm">
          <div className="flex justify-between">
            <dt>Recibe</dt>
            <dd>{pedido.envio.nombre} · {pedido.envio.telefono}</dd>
          </div>
          {pedido.envio.indicaciones && (
            <div className="flex justify-between gap-4">
              <dt>Indicaciones</dt>
              <dd className="text-right">{pedido.envio.indicaciones}</dd>
            </div>
          )}
          <div className="mt-2 flex justify-between border-t border-borders pt-3 text-base font-semibold">
            <dt>Total ({count} {count === 1 ? 'artículo' : 'artículos'})</dt>
            <dd className="font-display text-xl">{formatPrice(pedido.total)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link
          to="/"
          className="flex-1 rounded-full bg-verde px-6 py-3 text-center font-semibold text-main-bg hover:opacity-90"
        >
          Seguir comprando
        </Link>
        <Link
          to="/mis-pedidos"
          className="flex-1 rounded-full border border-verde px-6 py-3 text-center font-semibold hover:bg-nav-pill"
        >
          Mis pedidos
        </Link>
      </div>
    </section>
  )
}

export default OrderConfirmation
