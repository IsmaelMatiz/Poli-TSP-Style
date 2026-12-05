import { useCallback, useEffect, useState } from 'react'
import type { Order } from '../../types/order.ts'
import useAuth from '../auth/useAuth.ts'
import { getMisPedidos } from './ordersService.ts'

// Carga los pedidos del usuario con sesión.
// "reintentar" vuelve a pedirlos si la carga falló.
function useMisPedidos() {
  const { user } = useAuth()
  const uid = user?.uid
  const [pedidos, setPedidos] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // Cambiar este número fuerza una nueva carga
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    if (!uid) return
    // Si el componente se desmonta antes de la respuesta, no actualizamos el estado
    let activo = true

    getMisPedidos(uid)
      .then((lista) => {
        if (activo) setPedidos(lista)
      })
      .catch((err: unknown) => {
        console.error(err)
        if (activo) setError('No pudimos cargar tus pedidos.')
      })
      .finally(() => {
        if (activo) setLoading(false)
      })

    return () => {
      activo = false
    }
  }, [uid, intento])

  const reintentar = useCallback(() => {
    setError(null)
    setLoading(true)
    setIntento((n) => n + 1)
  }, [])

  return { pedidos, loading, error, reintentar }
}

export default useMisPedidos
