import { useState } from 'react'
import { Link } from 'react-router'
import { formatPrice } from '../../lib/format.ts'
import type { Genero, Product, Tipo } from '../../types/product.ts'
import QuantitySelector from './QuantitySelector.tsx'
import SizeSelector from './SizeSelector.tsx'

const generoTexto: Record<Genero, string> = {
  hombre: 'Hombre',
  mujer: 'Mujer',
}

const tipoTexto: Record<Tipo, string> = {
  camisa: 'Camisas',
  pantalon: 'Pantalones',
  zapatos: 'Zapatos',
}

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
    <article className="mx-auto w-full max-w-6xl py-4">
      <nav aria-label="Migas de pan" className="mb-6 text-sm text-secondary-color">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link to="/" className="hover:text-verde hover:underline">Inicio</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to={`/?genero=${product.genero}`} className="hover:text-verde hover:underline">
              {generoTexto[product.genero]}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-semibold text-verde">{product.nombre}</li>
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
              {generoTexto[product.genero]} / {tipoTexto[product.tipo]}
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold md:text-4xl">{product.nombre}</h1>
            <p className="mt-3 text-2xl font-semibold">{formatPrice(product.precio)}</p>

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

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              disabled={!puedeAgregar}
              onClick={() => onAddToCart(talla, cantidad)}
              className="flex-1 rounded-full bg-verde px-6 py-3 font-semibold text-main-bg hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Agregar a la bolsa
            </button>
            <button
              type="button"
              disabled={!puedeAgregar}
              onClick={() => onBuyNow(talla, cantidad)}
              className="flex-1 rounded-full border border-verde px-6 py-3 font-semibold hover:bg-nav-pill disabled:cursor-not-allowed disabled:opacity-50"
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
