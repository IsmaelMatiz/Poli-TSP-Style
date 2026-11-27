import { useEffect } from 'react'
import { Link, useParams } from 'react-router'
import ProductDetail from './ProductDetail.tsx'
import useProduct from './useProduct.ts'

function Product() {
  const { id = '' } = useParams<{ id: string }>()
  const { product, loading, error } = useProduct(id)

  // Título de la pestaña con el nombre del producto
  useEffect(() => {
    if (!product) return
    document.title = `${product.nombre} · PoliStyle`
    return () => {
      document.title = 'PoliStyle'
    }
  }, [product])

  // Único lugar donde se agrega a la bolsa
  function handleAdd(talla: string, cantidad: number) {
    // TODO S3-03: agregar al carrito (users/{uid}/cart/actual) con talla y cantidad
    void talla
    void cantidad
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

  // key: si cambia el producto, la talla y la cantidad vuelven a empezar
  return <ProductDetail key={product.id} product={product} onAddToCart={handleAdd} />
}

export default Product
