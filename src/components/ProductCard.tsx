import { Link } from 'react-router'
import { formatPrice } from '../lib/format.ts'
import type { Genero, Product, Tipo } from '../types/product.ts'

// Textos que se muestran en la etiqueta "Hombre · Camisas"
const nombreGenero: Record<Genero, string> = {
  hombre: 'Hombre',
  mujer: 'Mujer',
}

const nombreTipo: Record<Tipo, string> = {
  camisa: 'Camisas',
  pantalon: 'Pantalones',
  zapatos: 'Zapatos',
}

// Color de fondo de la foto según el tipo de producto
const fondoTipo: Record<Tipo, string> = {
  camisa: 'bg-cat-shirt',
  pantalon: 'bg-cat-pants',
  zapatos: 'bg-cat-shoes',
}

interface ProductCardProps {
  product: Product
}

function ProductCard({ product }: ProductCardProps) {
  const agotado = product.stock === 0
  const quedanPocos = product.stock > 0 && product.stock <= 5
  const enlace = `/producto/${product.id}`

  let textoStock = `${product.stock} disponibles`
  if (agotado) textoStock = 'Agotado por ahora'
  else if (quedanPocos) textoStock = `¡Quedan ${product.stock}!`

  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-borders bg-card-bg">
      <Link to={enlace} className={`relative block aspect-[4/5] shrink-0 overflow-hidden ${fondoTipo[product.tipo]}`}>
        <img
          src={product.imagen}
          alt={product.nombre}
          loading="lazy"
          className={`absolute inset-0 h-full w-full object-cover ${agotado ? 'opacity-60' : ''}`}
        />
        {agotado && (
          <span className="absolute left-3 top-3 rounded-full bg-verde px-3 py-1 text-xs font-medium text-main-bg">
            Agotado
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <span className="text-xs font-medium uppercase tracking-wide text-secondary-soft">
          {nombreGenero[product.genero]} · {nombreTipo[product.tipo]}
        </span>
        <Link to={enlace} className="font-display text-lg font-semibold leading-tight hover:underline">
          {product.nombre}
        </Link>

        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="font-display text-xl font-semibold">{formatPrice(product.precio)}</span>
          {/* Abre el detalle: allí se elige la talla antes de agregar a la bolsa */}
          {agotado ? (
            <span
              aria-hidden="true"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-nav-pill text-xl text-secondary-soft"
            >
              +
            </span>
          ) : (
            <Link
              to={enlace}
              aria-label={`Elegir talla de ${product.nombre}`}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-ambar text-xl font-semibold text-verde hover:bg-ambar-oscuro"
            >
              +
            </Link>
          )}
        </div>
        <span className={`text-sm ${quedanPocos ? 'font-medium text-ambar-oscuro' : 'text-secondary-color'}`}>
          {textoStock}
        </span>
      </div>
    </article>
  )
}

export default ProductCard
