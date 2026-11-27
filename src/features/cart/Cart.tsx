import { Link } from 'react-router'
import { formatPrice } from '../../lib/format.ts'
import type { CartItem } from '../../types/cart.ts'
import useProducts from '../catalog/useProducts.ts'
import { MAXIMO_POR_LINEA } from './CartContext.ts'
import useCart from './useCart.ts'

const botonCantidad =
  'flex h-9 w-9 items-center justify-center rounded-full text-lg font-semibold hover:bg-nav-pill disabled:cursor-not-allowed disabled:opacity-40'

function Cart() {
  const { items, count, subtotal, loading, updateQuantity, removeItem } = useCart()
  // Los productos traen el stock actual, para no dejar pedir más de lo que hay
  const { products } = useProducts()

  function maximoDe(item: CartItem) {
    const producto = products.find((p) => p.id === item.productId)
    if (!producto) return MAXIMO_POR_LINEA
    // Si el stock bajó, al menos dejamos la cantidad que ya tenía
    return Math.max(Math.min(producto.stock, MAXIMO_POR_LINEA), 1)
  }

  function cambiarCantidad(item: CartItem, cantidad: number) {
    updateQuantity(item.productId, item.talla, cantidad).catch((err: unknown) => console.error(err))
  }

  function eliminar(item: CartItem) {
    removeItem(item.productId, item.talla).catch((err: unknown) => console.error(err))
  }

  if (loading) {
    return <p className="p-8 text-center text-secondary-color">Cargando tu bolsa...</p>
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto mt-8 w-full max-w-md rounded-[28px] border border-borders bg-card-bg p-8 text-center">
        <h1 className="font-display text-2xl font-semibold">Tu bolsa está vacía</h1>
        <p className="mt-2 text-secondary-color">Explora el catálogo y agrega lo que te guste.</p>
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
    <section className="mx-auto w-full max-w-6xl py-4">
      <h1 className="mb-6 font-display text-3xl font-semibold">Tu bolsa ({count})</h1>

      <div className="grid gap-8 md:grid-cols-[1fr_320px]">
        <ul className="flex flex-col gap-4">
          {items.map((item) => {
            const maximo = maximoDe(item)
            const enlace = `/producto/${item.productId}`
            return (
              <li
                key={`${item.productId}-${item.talla}`}
                className="flex gap-4 rounded-3xl border border-borders bg-card-bg p-4"
              >
                <Link to={enlace} className="shrink-0">
                  <img
                    src={item.imagen}
                    alt={item.nombre}
                    className="h-28 w-24 rounded-2xl bg-second-bg object-cover"
                  />
                </Link>

                <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <Link to={enlace} className="font-display text-lg font-semibold leading-tight hover:underline">
                      {item.nombre}
                    </Link>
                    <p className="text-sm text-secondary-color">Talla: {item.talla}</p>
                    <p className="text-sm text-secondary-color">{formatPrice(item.precio)} c/u</p>
                    <button
                      type="button"
                      onClick={() => eliminar(item)}
                      aria-label={`Eliminar ${item.nombre}, talla ${item.talla}`}
                      className="mt-2 text-sm font-semibold underline hover:text-ambar-oscuro"
                    >
                      Eliminar
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-6 sm:flex-col sm:items-end">
                    <div
                      role="group"
                      aria-label={`Cantidad de ${item.nombre}, talla ${item.talla}`}
                      className="flex items-center rounded-full border border-borders bg-main-bg"
                    >
                      <button
                        type="button"
                        aria-label="Quitar una unidad"
                        onClick={() => cambiarCantidad(item, item.cantidad - 1)}
                        disabled={item.cantidad <= 1}
                        className={botonCantidad}
                      >
                        −
                      </button>
                      <span aria-live="polite" className="w-8 text-center font-semibold">
                        {item.cantidad}
                      </span>
                      <button
                        type="button"
                        aria-label="Agregar una unidad"
                        onClick={() => cambiarCantidad(item, item.cantidad + 1)}
                        disabled={item.cantidad >= maximo}
                        className={botonCantidad}
                      >
                        +
                      </button>
                    </div>
                    <p className="font-display text-lg font-semibold">
                      {formatPrice(item.precio * item.cantidad)}
                    </p>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>

        <aside className="h-fit rounded-3xl border border-borders bg-card-bg p-6">
          <h2 className="font-display text-xl font-semibold">Resumen</h2>
          <dl className="mt-4 flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <dt>Subtotal ({count} {count === 1 ? 'artículo' : 'artículos'})</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Envío en Bogotá</dt>
              <dd className="font-semibold">Gratis</dd>
            </div>
            <div className="mt-2 flex justify-between border-t border-borders pt-3 text-base font-semibold">
              <dt>Total a pagar</dt>
              <dd className="font-display text-xl">{formatPrice(subtotal)}</dd>
            </div>
          </dl>

          <p className="mt-4 rounded-2xl bg-second-bg px-4 py-3 text-sm">
            Pago contra entrega en efectivo: pagas cuando recibes el pedido.
          </p>

          {/* El checkout llega en S4-05 */}
          <button
            type="button"
            disabled
            title="Disponible pronto"
            className="mt-4 w-full cursor-not-allowed rounded-full bg-verde px-6 py-3 font-semibold text-main-bg opacity-50"
          >
            Finalizar compra
          </button>
          <Link to="/" className="mt-3 block text-center text-sm font-semibold underline">
            Seguir comprando
          </Link>
        </aside>
      </div>
    </section>
  )
}

export default Cart
