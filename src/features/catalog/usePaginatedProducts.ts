import { useEffect, useRef, useState } from 'react'
import type { QueryDocumentSnapshot } from 'firebase/firestore'
import { getProductsPage } from '../../lib/products.ts'
import type { Genero, Product, Tipo } from '../../types/product.ts'

interface Estado {
  clave: string // filtro al que pertenecen estos datos
  productos: Product[]
  cursor: QueryDocumentSnapshot | null
  hayMas: boolean
  cargando: boolean
  cargandoMas: boolean
  error: string | null
}

function estadoInicial(clave: string): Estado {
  return {
    clave,
    productos: [],
    cursor: null,
    hayMas: false,
    cargando: true,
    cargandoMas: false,
    error: null,
  }
}

// Carga el catálogo de a páginas, filtrado por género y tipo.
// Va acumulando los productos con cargarMas() y vuelve a la primera
// página cuando cambia el filtro.
function usePaginatedProducts(genero: Genero | null, tipo: Tipo | null) {
  const clave = `${genero ?? 'todo'}-${tipo ?? 'todo'}`
  const [estado, setEstado] = useState<Estado>(() => estadoInicial(clave))
  // Se incrementa para volver a pedir la primera página (botón Reintentar).
  const [intento, setIntento] = useState(0)
  // Número de la última petición; si llega una respuesta de otra anterior
  // (otro filtro o un clic viejo) se descarta.
  const ultimaPeticion = useRef(0)

  // Mientras llega la primera página de un filtro nuevo no se muestran los
  // productos del filtro anterior.
  const actual = estado.clave === clave ? estado : estadoInicial(clave)

  useEffect(() => {
    // Igual que en useProducts: si se desmonta o cambia el filtro, se ignora.
    let activo = true
    const id = ++ultimaPeticion.current

    getProductsPage({ genero, tipo })
      .then((pagina) => {
        if (!activo || ultimaPeticion.current !== id) return
        setEstado({
          clave: `${genero ?? 'todo'}-${tipo ?? 'todo'}`,
          productos: pagina.productos,
          cursor: pagina.cursor,
          hayMas: pagina.hayMas,
          cargando: false,
          cargandoMas: false,
          error: null,
        })
      })
      .catch((err: unknown) => {
        console.error(err)
        if (!activo || ultimaPeticion.current !== id) return
        setEstado({
          ...estadoInicial(`${genero ?? 'todo'}-${tipo ?? 'todo'}`),
          cargando: false,
          error: 'No pudimos cargar los productos.',
        })
      })

    return () => {
      activo = false
    }
  }, [genero, tipo, intento])

  function cargarMas() {
    if (actual.cargando || actual.cargandoMas || !actual.hayMas) return
    const id = ++ultimaPeticion.current
    setEstado({ ...actual, cargandoMas: true, error: null })

    getProductsPage({ genero, tipo }, actual.cursor)
      .then((pagina) => {
        if (ultimaPeticion.current !== id) return
        setEstado((previo) => ({
          ...previo,
          productos: [...previo.productos, ...pagina.productos],
          cursor: pagina.cursor,
          hayMas: pagina.hayMas,
          cargandoMas: false,
        }))
      })
      .catch((err: unknown) => {
        console.error(err)
        if (ultimaPeticion.current !== id) return
        setEstado((previo) => ({
          ...previo,
          cargandoMas: false,
          error: 'No pudimos cargar más productos.',
        }))
      })
  }

  // Si falló la primera página se vuelve a pedir; si falló una siguiente,
  // se intenta otra vez desde el mismo cursor.
  function reintentar() {
    if (actual.productos.length > 0) {
      cargarMas()
      return
    }
    setEstado(estadoInicial(clave))
    setIntento((n) => n + 1)
  }

  return {
    productos: actual.productos,
    cargando: actual.cargando,
    cargandoMas: actual.cargandoMas,
    error: actual.error,
    hayMas: actual.hayMas,
    cargarMas,
    reintentar,
  }
}

export default usePaginatedProducts
