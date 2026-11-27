import { useEffect, useState } from 'react'
import { getProductById } from '../../lib/products.ts'
import type { Product } from '../../types/product.ts'

interface Resultado {
  id: string // id del producto al que corresponde este resultado
  product: Product | null
  error: string
}

// Trae un producto de Firestore por su id.
// product es null mientras carga, si hubo error o si el producto no existe.
function useProduct(id: string) {
  const [resultado, setResultado] = useState<Resultado | null>(null)

  useEffect(() => {
    // Si el usuario cambia de producto antes de que llegue la respuesta,
    // ignoramos la respuesta vieja.
    let vigente = true

    getProductById(id)
      .then((product) => {
        if (vigente) setResultado({ id, product, error: '' })
      })
      .catch(() => {
        if (vigente) {
          setResultado({
            id,
            product: null,
            error: 'No pudimos cargar el producto. Revisa tu conexión e inténtalo de nuevo.',
          })
        }
      })

    return () => {
      vigente = false
    }
  }, [id])

  // Mientras no tengamos el resultado de ESTE id, está cargando
  const loading = resultado === null || resultado.id !== id

  return {
    product: loading ? null : resultado.product,
    loading,
    error: loading ? '' : resultado.error,
  }
}

export default useProduct
