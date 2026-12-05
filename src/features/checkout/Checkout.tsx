import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { formatPrice } from '../../lib/format.ts'
import type { DatosEnvio, OrderItem } from '../../types/order.ts'
import useAuth from '../auth/useAuth.ts'
import useCart from '../cart/useCart.ts'
import useProduct from '../catalog/useProduct.ts'
import useProducts from '../catalog/useProducts.ts'
import { crearPedido, ErrorPedido, MAXIMO_POR_LINEA } from './orderService.ts'
import { normalizarEnvio, validarEnvio, type ErroresEnvio } from './validarEnvio.ts'

const inputClass =
  'w-full rounded-2xl border border-borders bg-main-bg px-4 py-2.5 outline-none focus:border-verde focus:ring-2 focus:ring-verde/20 aria-[invalid=true]:border-ambar-oscuro'

const envioVacio: DatosEnvio = { nombre: '', telefono: '', direccion: '', barrio: '', indicaciones: '' }

function Cargando() {
  return <p className="p-8 text-center text-secondary-color">Preparando tu pedido...</p>
}

// Dos orígenes:
// - /checkout                                  -> compra todo lo que hay en la bolsa
// - /checkout?producto=..&talla=..&cantidad=.. -> "Comprar ahora" de un solo artículo
// Van en la URL (y no en location.state) para que sobrevivan a una recarga.
function Checkout() {
  const [params] = useSearchParams()
  const producto = params.get('producto')

  useEffect(() => {
    document.title = 'Finalizar compra · PoliStyle'
    return () => {
      document.title = 'PoliStyle'
    }
  }, [])

  if (producto) {
    return (
      <CompraDirecta
        productId={producto}
        talla={params.get('talla') ?? ''}
        cantidad={Number(params.get('cantidad') ?? '1')}
      />
    )
  }
  return <CompraBolsa />
}

interface CompraDirectaProps {
  productId: string
  talla: string
  cantidad: number
}

function CompraDirecta({ productId, talla, cantidad }: CompraDirectaProps) {
  const { product, loading } = useProduct(productId)

  if (loading) return <Cargando />

  // Si la URL quedó rara o el producto ya no existe, volvemos a la bolsa
  const valida =
    product !== null &&
    product.tallas.includes(talla) &&
    Number.isInteger(cantidad) &&
    cantidad >= 1 &&
    cantidad <= MAXIMO_POR_LINEA
  if (!valida) return <Navigate to="/carrito" replace />

  const item: OrderItem = {
    productId: product.id,
    nombre: product.nombre,
    precio: product.precio,
    imagen: product.imagen,
    talla,
    cantidad,
  }
  // Este flujo no toca la bolsa
  return <FormularioPedido items={[item]} />
}

function CompraBolsa() {
  const { items, loading, clear } = useCart()
  // El pedido se cobra con el precio actual del producto, no con el que se guardó en la bolsa
  const { products, loading: cargandoProductos } = useProducts()
  // Al vaciar la bolsa después de comprar, no hay que mandar a la bolsa vacía
  const [creado, setCreado] = useState(false)

  if (loading || cargandoProductos) return <Cargando />
  if (items.length === 0 && !creado) return <Navigate to="/carrito" replace />

  async function vaciarBolsa() {
    setCreado(true)
    try {
      await clear()
    } catch (err) {
      // El pedido ya quedó creado: si falla vaciar la bolsa no es grave
      console.error(err)
    }
  }

  const actuales = items.map((item) => {
    const producto = products.find((p) => p.id === item.productId)
    return producto
      ? { ...item, nombre: producto.nombre, precio: producto.precio, imagen: producto.imagen }
      : item
  })

  return <FormularioPedido items={actuales} alCrear={vaciarBolsa} />
}

interface FormularioPedidoProps {
  items: OrderItem[]
  alCrear?: () => Promise<void> // se llama después de crear el pedido y antes de salir
}

function FormularioPedido({ items, alCrear }: FormularioPedidoProps) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [envio, setEnvio] = useState<DatosEnvio>(envioVacio)
  const [errores, setErrores] = useState<ErroresEnvio>({})
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const count = items.reduce((total, item) => total + item.cantidad, 0)
  const total = items.reduce((suma, item) => suma + item.precio * item.cantidad, 0)

  function cambiar(campo: keyof DatosEnvio, valor: string) {
    setEnvio((actual) => ({ ...actual, [campo]: valor }))
    // Si el campo tenía error, lo quitamos mientras corrige
    if (errores[campo]) setErrores((actuales) => ({ ...actuales, [campo]: undefined }))
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!user || enviando) return
    setError('')

    const nuevos = validarEnvio(envio)
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) {
      // Llevamos el foco al primer campo con problema
      const primero = Object.keys(nuevos)[0]
      document.getElementById(`envio-${primero}`)?.focus()
      return
    }

    setEnviando(true)
    try {
      const id = await crearPedido(user.uid, items, normalizarEnvio(envio))
      await alCrear?.()
      navigate(`/pedido/${id}`, { replace: true })
    } catch (err) {
      console.error(err)
      setError(
        err instanceof ErrorPedido
          ? err.message
          : 'No pudimos crear tu pedido. Revisa tu conexión e inténtalo de nuevo.',
      )
      setEnviando(false)
    }
  }

  function campo(
    nombre: keyof DatosEnvio,
    etiqueta: string,
    opciones: { autoComplete?: string; inputMode?: 'tel'; placeholder?: string; opcional?: boolean } = {},
  ) {
    const id = `envio-${nombre}`
    const mensaje = errores[nombre]
    return (
      <div className="flex flex-col gap-1">
        <label htmlFor={id} className="text-sm font-medium">
          {etiqueta}
          {opciones.opcional && <span className="font-normal text-secondary-color"> (opcional)</span>}
        </label>
        <input
          id={id}
          type={opciones.inputMode === 'tel' ? 'tel' : 'text'}
          inputMode={opciones.inputMode}
          autoComplete={opciones.autoComplete}
          placeholder={opciones.placeholder}
          value={envio[nombre]}
          onChange={(e) => cambiar(nombre, e.target.value)}
          aria-invalid={mensaje ? true : undefined}
          aria-describedby={mensaje ? `${id}-error` : undefined}
          className={inputClass}
        />
        {mensaje && (
          <p id={`${id}-error`} className="text-sm text-ambar-oscuro">
            {mensaje}
          </p>
        )}
      </div>
    )
  }

  return (
    <section className="mx-auto w-full max-w-6xl py-4">
      <h1 className="mb-6 font-display text-3xl font-semibold">Finalizar compra</h1>

      <div className="grid gap-8 md:grid-cols-[1fr_360px]">
        <form
          id="form-pedido"
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-4 rounded-3xl border border-borders bg-card-bg p-6"
        >
          <h2 className="font-display text-xl font-semibold">Datos de envío</h2>
          <p className="-mt-2 rounded-2xl bg-second-bg px-4 py-3 text-sm font-medium">
            Pago contra entrega en efectivo · Envíos solo en Bogotá
          </p>

          {campo('nombre', 'Nombre de quien recibe', { autoComplete: 'name' })}
          {campo('telefono', 'Celular', { autoComplete: 'tel-national', inputMode: 'tel', placeholder: '3001234567' })}
          {campo('direccion', 'Dirección', { autoComplete: 'street-address', placeholder: 'Calle 45 # 13-20, apto 301' })}
          {campo('barrio', 'Barrio', { placeholder: 'Chapinero' })}
          {campo('indicaciones', 'Indicaciones para la entrega', {
            opcional: true,
            placeholder: 'Torre 2, dejar en portería...',
          })}
          <p className="text-sm text-secondary-color">Ciudad: Bogotá D.C.</p>
        </form>

        <aside className="h-fit rounded-3xl border border-borders bg-card-bg p-6">
          <h2 className="font-display text-xl font-semibold">Tu pedido</h2>
          <ul className="mt-4 flex flex-col gap-3">
            {items.map((item) => (
              <li key={`${item.productId}-${item.talla}`} className="flex gap-3">
                <img
                  src={item.imagen}
                  alt=""
                  className="h-16 w-14 shrink-0 rounded-xl bg-second-bg object-cover"
                />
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
              <dt>Subtotal ({count} {count === 1 ? 'artículo' : 'artículos'})</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Envío en Bogotá</dt>
              <dd className="font-semibold">Gratis</dd>
            </div>
            <div className="mt-2 flex justify-between border-t border-borders pt-3 text-base font-semibold">
              <dt>Total a pagar</dt>
              <dd className="font-display text-xl">{formatPrice(total)}</dd>
            </div>
          </dl>

          {error && (
            <p role="alert" className="mt-4 rounded-2xl bg-cat-pants px-4 py-3 text-sm">
              {error}{' '}
              {/* Para corregir: la bolsa si vino de ahí, o el producto si fue "Comprar ahora" */}
              <Link
                to={alCrear ? '/carrito' : `/producto/${items[0].productId}`}
                className="font-semibold underline"
              >
                {alCrear ? 'Revisar mi bolsa' : 'Volver al producto'}
              </Link>
            </p>
          )}

          {/* form="form-pedido": el botón vive en el resumen pero envía el formulario */}
          <button
            type="submit"
            form="form-pedido"
            disabled={enviando}
            className="mt-4 w-full rounded-full bg-ambar px-6 py-3 font-semibold text-verde hover:bg-ambar-oscuro disabled:cursor-not-allowed disabled:opacity-60"
          >
            {enviando ? 'Enviando pedido...' : 'Confirmar pedido'}
          </button>
          <p className="mt-3 text-center text-xs text-secondary-color">
            Pagas {formatPrice(total)} en efectivo cuando recibas el pedido.
          </p>
        </aside>
      </div>
    </section>
  )
}

export default Checkout
