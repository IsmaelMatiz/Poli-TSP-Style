import ProductCard from './ProductCard.tsx'
import type { Product } from '../types/product.ts'

// Las columnas dependen del ancho del contenedor y no de la pantalla: en /buscar
// el panel de filtros le quita espacio a la grilla y las tarjetas no deben encogerse.
// Mismas columnas en el inicio, la búsqueda y mientras se carga.
const columnas = 'grid grid-cols-1 gap-6 @md:grid-cols-2 @2xl:grid-cols-3 @5xl:grid-cols-4'

interface ProductGridProps {
  products: Product[]
}

function ProductGrid({ products }: ProductGridProps) {
  return (
    <div className="@container">
      <div className={columnas}>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  )
}

// Tarjetas grises con la misma forma que ProductCard mientras llegan los productos
export function ProductGridCargando({ cantidad }: { cantidad: number }) {
  return (
    <div className="@container" aria-busy="true">
      <p className="sr-only" role="status">
        Cargando productos...
      </p>
      <div className={columnas}>
        {Array.from({ length: cantidad }, (_, i) => (
          <div key={i} aria-hidden="true" className="overflow-hidden rounded-3xl border border-borders bg-card-bg">
            <div className="aspect-[4/5] animate-pulse bg-nav-pill" />
            <div className="flex flex-col gap-2 p-4">
              <div className="h-3 w-1/3 animate-pulse rounded-full bg-nav-pill" />
              <div className="h-5 w-3/4 animate-pulse rounded-full bg-nav-pill" />
              <div className="mt-3 h-10 w-full animate-pulse rounded-full bg-nav-pill" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ProductGrid
