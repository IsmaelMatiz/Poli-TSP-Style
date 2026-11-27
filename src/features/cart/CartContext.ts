import { createContext } from 'react'
import type { CartItem } from '../../types/cart.ts'

// Nunca más de 10 unidades por línea (mismo producto y misma talla)
export const MAXIMO_POR_LINEA = 10

export interface CartState {
  items: CartItem[]
  count: number // suma de las cantidades
  subtotal: number // suma de precio x cantidad, en COP
  loading: boolean
  // Devuelve cuántas unidades se agregaron de verdad (puede ser menos por el límite)
  addItem: (item: CartItem, stock?: number) => Promise<number>
  updateQuantity: (productId: string, talla: string, cantidad: number) => Promise<void>
  removeItem: (productId: string, talla: string) => Promise<void>
  clear: () => Promise<void>
}

// Valor inicial: carrito vacío (se usa solo si falta el CartProvider)
const CartContext = createContext<CartState>({
  items: [],
  count: 0,
  subtotal: 0,
  loading: true,
  addItem: async () => 0,
  updateQuantity: async () => {},
  removeItem: async () => {},
  clear: async () => {},
})

export default CartContext
