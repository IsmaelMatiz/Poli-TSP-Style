import { doc, onSnapshot, setDoc } from 'firebase/firestore'
import { db } from '../../lib/firebase.ts'
import type { CartItem } from '../../types/cart.ts'

// Cada usuario tiene un solo carrito: users/{uid}/cart/actual
function cartRef(uid: string) {
  return doc(db, 'users', uid, 'cart', 'actual')
}

// Escucha el carrito del usuario: avisa al inicio y cada vez que cambia.
// Devuelve la función para dejar de escuchar.
export function listenCart(
  uid: string,
  onChange: (items: CartItem[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    cartRef(uid),
    (snapshot) => {
      // Si el documento todavía no existe, el carrito está vacío
      const items = snapshot.exists() ? (snapshot.data().items as CartItem[]) : []
      onChange(items ?? [])
    },
    onError,
  )
}

// Guarda la lista completa. Las reglas solo aceptan el campo "items".
export async function saveCart(uid: string, items: CartItem[]) {
  await setDoc(cartRef(uid), { items })
}
