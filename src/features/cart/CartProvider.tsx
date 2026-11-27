import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { CartItem } from '../../types/cart.ts'
import useAuth from '../auth/useAuth.ts'
import { listenCart, saveCart } from './cartService.ts'
import CartContext, { MAXIMO_POR_LINEA } from './CartContext.ts'

interface Carrito {
  uid: string // usuario al que pertenecen estos items
  items: CartItem[]
}

interface CartProviderProps {
  children: ReactNode
}

// Dos líneas son la misma si tienen el mismo producto y la misma talla
function esLaLinea(item: CartItem, productId: string, talla: string) {
  return item.productId === productId && item.talla === talla
}

function CartProvider({ children }: CartProviderProps) {
  const { user, loading: authLoading } = useAuth()
  const uid = user?.uid ?? null
  const [carrito, setCarrito] = useState<Carrito | null>(null)
  // Última lista que conocemos (la que llegó o la que acabamos de guardar).
  // Así, si se hacen clics muy seguidos, cada cambio parte del anterior y no se pierde ninguno.
  const ultimos = useRef<CartItem[]>([])

  useEffect(() => {
    ultimos.current = []
    if (!uid) return
    // Firestore avisa al inicio y cada vez que cambia el carrito (también en otra pestaña)
    const unsubscribe = listenCart(
      uid,
      (items) => {
        ultimos.current = items
        setCarrito({ uid, items })
      },
      (error) => {
        console.error(error)
        setCarrito({ uid, items: [] })
      },
    )
    return unsubscribe
  }, [uid])

  // Solo usamos los items si son del usuario que tiene la sesión ahora.
  // Así, al salir o cambiar de cuenta nunca se ve la bolsa de otra persona.
  const vigente = uid !== null && carrito?.uid === uid
  const items = vigente ? carrito.items : []
  const loading = authLoading || (uid !== null && !vigente)

  const count = items.reduce((total, item) => total + item.cantidad, 0)
  const subtotal = items.reduce((total, item) => total + item.precio * item.cantidad, 0)

  async function guardar(nuevos: CartItem[]) {
    if (!uid) throw new Error('Hay que iniciar sesión para usar la bolsa')
    // Si la bolsa aún no ha cargado, guardar ahora borraría lo que ya tenía
    if (!vigente) throw new Error('La bolsa todavía está cargando')
    ultimos.current = nuevos
    await saveCart(uid, nuevos)
  }

  async function addItem(item: CartItem, stock?: number) {
    const maximo = stock === undefined ? MAXIMO_POR_LINEA : Math.min(stock, MAXIMO_POR_LINEA)
    const actuales = ultimos.current
    const existente = actuales.find((i) => esLaLinea(i, item.productId, item.talla))
    const actual = existente ? existente.cantidad : 0
    const nuevaCantidad = Math.min(actual + item.cantidad, maximo)
    const agregadas = nuevaCantidad - actual
    if (agregadas <= 0) return 0

    if (existente) {
      await guardar(
        actuales.map((i) => (i === existente ? { ...i, cantidad: nuevaCantidad } : i)),
      )
    } else {
      await guardar([...actuales, { ...item, cantidad: nuevaCantidad }])
    }
    return agregadas
  }

  async function updateQuantity(productId: string, talla: string, cantidad: number) {
    const nuevaCantidad = Math.max(1, Math.min(cantidad, MAXIMO_POR_LINEA))
    await guardar(
      ultimos.current.map((i) =>
        esLaLinea(i, productId, talla) ? { ...i, cantidad: nuevaCantidad } : i,
      ),
    )
  }

  async function removeItem(productId: string, talla: string) {
    await guardar(ultimos.current.filter((i) => !esLaLinea(i, productId, talla)))
  }

  async function clear() {
    await guardar([])
  }

  return (
    <CartContext.Provider
      value={{ items, count, subtotal, loading, addItem, updateQuantity, removeItem, clear }}
    >
      {children}
    </CartContext.Provider>
  )
}

export default CartProvider
