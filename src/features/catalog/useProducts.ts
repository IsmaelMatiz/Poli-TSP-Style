import { useEffect, useState } from 'react'
import { getProducts } from '../../lib/products.ts'
import type { Product } from '../../types/product.ts'

// Carga todos los productos de Firestore una sola vez.
// Devuelve la lista, si todavía está cargando y si hubo un error.
function useProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Si el componente se desmonta antes de que llegue la respuesta,
    // no actualizamos el estado.
    let activo = true

    getProducts()
      .then((lista) => {
        if (activo) setProducts(lista)
      })
      .catch((err: unknown) => {
        console.error(err)
        if (activo) setError('No pudimos cargar los productos.')
      })
      .finally(() => {
        if (activo) setLoading(false)
      })

    return () => {
      activo = false
    }
  }, [])

  return { products, loading, error }
}

export default useProducts
