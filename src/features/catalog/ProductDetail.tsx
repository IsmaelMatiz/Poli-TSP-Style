import { useState } from 'react'
import { Link } from 'react-router'
import { nombreGenero, nombreTipo } from '../../lib/categorias.ts'
import { formatPrice } from '../../lib/format.ts'
import type { Product } from '../../types/product.ts'
import QuantitySelector from './QuantitySelector.tsx'
import SizeSelector from './SizeSelector.tsx'

// Nunca se pueden pedir más de 10 unidades de un mismo producto a la vez
const MAXIMO_POR_PEDIDO = 10

interface ProductDetailProps {
  product: Product
  onAddToCart: (talla: string, cantidad: number) => void
  onBuyNow: (talla: string, cantidad: number) => void
}

function ProductDetail({ product, onAddToCart, onBuyNow }: ProductDetailProps) {
  const [talla, setTalla] = useState('')
  const [cantidad, setCantidad] = useState(1)

  const agotado = product.stock <= 0
  const ultimas = !agotado && product.stock <= 5
  const maximo = Math.min(product.stock, MAXIMO_POR_PEDIDO)
  const puedeAgregar = !agotado && talla !== ''

  return (
    <article className="mx-auto w-full max-w-6xl">
      <nav aria-label="Migas de pan" className="mb-6 text-sm text-secondary-color">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link to="/" className="hover:text-verde hover:underline">Inicio</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to={`/?genero=${product.genero}`} className="hover:text-verde hover:underline">
              {nombreGenero[product.genero]}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              to={`/?genero=${product.genero}&tipo=${product.tipo}`}
              className="hover:text-verde hover:underline"
            >
              {nombreTipo[product.tipo]}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="min-w-0 font-semibold text-verde">{product.nombre}</li>
        </ol>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <img
          src={product.imagen}
          alt={product.nombre}
          className="aspect-[4/5] w-full rounded-[28px] bg-second-bg object-cover"
        />

        <div className="flex flex-col gap-6">
          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-secondary-color">
              {nombreGenero[product.genero]} / {nombreTipo[product.tipo]}
            </p>
            <h1 className="mt-1 break-words font-display text-3xl font-semibold md:text-4xl">{product.nombre}</h1>
            <p className="mt-3 font-display text-2xl font-semibold">{formatPrice(product.precio)}</p>

            {agotado ? (
              <p className="mt-3 inline-block rounded-full bg-cat-pants px-3 py-1 text-sm font-semibold">
                Agotado
              </p>
            ) : (
              <p className="mt-3 text-sm text-secondary-color">
                {ultimas && <span className="mr-2 font-semibold text-ambar">¡Últimas unidades!</span>}
                Disponible: {product.stock} {product.stock === 1 ? 'unidad' : 'unidades'}
              </p>
            )}
          </div>

          <SizeSelector
            tallas={product.tallas}
            selected={talla}
            onSelect={setTalla}
            disabled={agotado}
          />

          <QuantitySelector
            value={cantidad}
            max={Math.max(maximo, 1)}
            onChange={setCantidad}
            disabled={agotado}
          />

          {/* En tablet la columna es angosta: los botones van uno sobre otro */}
          <div className="flex flex-col gap-3 sm:flex-row md:flex-col lg:flex-row">
            <button
              type="button"
              disabled={!puedeAgregar}
              onClick={() => onAddToCart(talla, cantidad)}
              className="btn-accion flex-1 py-3"
            >
              Agregar a la bolsa
            </button>
            <button
              type="button"
              disabled={!puedeAgregar}
              onClick={() => onBuyNow(talla, cantidad)}
              className="btn-secundario flex-1 py-3"
            >
              Comprar ahora
            </button>
          </div>
          {!agotado && talla === '' && (
            <p className="-mt-3 text-sm text-secondary-color">Elige una talla para agregarlo a la bolsa o comprarlo.</p>
          )}

          <p className="rounded-2xl bg-second-bg px-4 py-3 text-sm">
            Pago contra entrega en efectivo · Envíos a toda Bogotá
          </p>

          <div>
            <h2 className="mb-2 font-display text-lg font-semibold">Descripción</h2>
            <p className="leading-relaxed text-secondary-color">{product.descripcion}</p>
          </div>
        </div>
      </div>
    </article>
  )
}

export default ProductDetail
