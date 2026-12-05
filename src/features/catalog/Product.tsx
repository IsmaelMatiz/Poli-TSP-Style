import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import useTitulo from '../../lib/useTitulo.ts'
import useAuth from '../auth/useAuth.ts'
import useCart from '../cart/useCart.ts'
import ProductDetail from './ProductDetail.tsx'
import useProduct from './useProduct.ts'

function Product() {
  const { id = '' } = useParams<{ id: string }>()
  const { product, loading, error } = useProduct(id)
  const { user } = useAuth()
  const { addItem } = useCart()
  const navigate = useNavigate()
  const location = useLocation()
  // Mensaje después de agregar; guarda el id para no mostrarlo en otro producto
  const [aviso, setAviso] = useState<{ id: string; texto: string; ok: boolean } | null>(null)

  // Título de la pestaña con el nombre del producto
  let titulo: string | null = null
  if (product) titulo = product.nombre
  else if (!loading) titulo = error ? 'Producto' : 'Producto no encontrado'
  useTitulo(titulo)

  // Único lugar donde se agrega a la bolsa
  async function handleAdd(talla: string, cantidad: number) {
    if (!product) return

    // Sin sesión no hay bolsa: vamos a ingresar y luego volvemos aquí
    if (!user) {
      navigate('/ingresar', { state: { from: location } })
      return
    }

    try {
      const agregadas = await addItem(
        {
          productId: product.id,
          nombre: product.nombre,
          precio: product.precio,
          imagen: product.imagen,
          talla,
          cantidad,
        },
        product.stock,
      )
      if (agregadas === 0) {
        setAviso({ id: product.id, texto: 'Ya tienes el máximo de esta talla en tu bolsa', ok: true })
      } else if (agregadas < cantidad) {
        setAviso({ id: product.id, texto: `Agregamos ${agregadas}: llegaste al máximo de esta talla`, ok: true })
      } else {
        setAviso({ id: product.id, texto: 'Agregado a tu bolsa', ok: true })
      }
    } catch (err) {
      console.error(err)
      setAviso({ id: product.id, texto: 'No pudimos agregarlo. Inténtalo de nuevo.', ok: false })
    }
  }

  // Compra de este único artículo, sin pasar por la bolsa.
  // Va en la URL para que el checkout sobreviva a una recarga; si no hay sesión,
  // ProtectedRoute manda a ingresar y luego vuelve a esta misma dirección.
  function handleBuyNow(talla: string, cantidad: number) {
    if (!product) return
    const params = new URLSearchParams({ producto: product.id, talla, cantidad: String(cantidad) })
    navigate(`/checkout?${params}`)
  }

  if (loading) {
    return (
      <div aria-busy="true" aria-label="Cargando producto" className="mx-auto w-full max-w-6xl py-4">
        <div className="mb-6 h-4 w-48 animate-pulse rounded-full bg-second-bg" />
        <div className="grid gap-8 md:grid-cols-2 md:gap-12">
          <div className="aspect-[4/5] w-full animate-pulse rounded-[28px] bg-second-bg" />
          <div className="flex flex-col gap-4">
            <div className="h-4 w-32 animate-pulse rounded-full bg-second-bg" />
            <div className="h-9 w-3/4 animate-pulse rounded-full bg-second-bg" />
            <div className="h-7 w-28 animate-pulse rounded-full bg-second-bg" />
            <div className="mt-4 flex gap-2">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-10 w-12 animate-pulse rounded-full bg-second-bg" />
              ))}
            </div>
            <div className="mt-4 h-12 w-full animate-pulse rounded-full bg-second-bg" />
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <section className="mx-auto mt-8 w-full max-w-md rounded-[28px] border border-borders bg-card-bg p-8 text-center">
        <p role="alert">{error}</p>
        <Link to="/" className="mt-4 inline-block font-semibold underline">Volver al catálogo</Link>
      </section>
    )
  }

  if (!product) {
    return (
      <section className="mx-auto mt-8 w-full max-w-md rounded-[28px] border border-borders bg-card-bg p-8 text-center">
        <h1 className="font-display text-xl font-semibold">Este producto no existe o ya no está disponible</h1>
        <Link
          to="/"
          className="mt-6 inline-block rounded-full bg-verde px-6 py-3 font-semibold text-main-bg hover:opacity-90"
        >
          Ver el catálogo
        </Link>
      </section>
    )
  }

  const avisoVisible = aviso !== null && aviso.id === product.id

  // key: si cambia el producto, la talla y la cantidad vuelven a empezar
  return (
    <>
      <ProductDetail key={product.id} product={product} onAddToCart={handleAdd} onBuyNow={handleBuyNow} />
      {/* role="status": los lectores de pantalla leen el mensaje cuando aparece */}
      <div role="status" className="fixed inset-x-4 bottom-4 flex justify-center sm:inset-x-auto sm:right-8">
        {avisoVisible && (
          <p
            className={`flex items-center gap-4 rounded-full px-5 py-3 text-sm font-semibold shadow-lg ${
              aviso.ok ? 'bg-verde text-main-bg' : 'bg-cat-pants text-verde'
            }`}
          >
            {aviso.texto}
            {aviso.ok && (
              <Link to="/carrito" className="rounded-full bg-ambar px-4 py-1.5 text-verde hover:bg-ambar-oscuro">
                Ver bolsa
              </Link>
            )}
          </p>
        )}
      </div>
    </>
  )
}

export default Product
