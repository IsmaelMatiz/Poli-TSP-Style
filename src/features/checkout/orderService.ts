import { collection, doc, getDoc, runTransaction, serverTimestamp } from 'firebase/firestore'
import { db } from '../../lib/firebase.ts'
import type { DatosEnvio, Order, OrderItem } from '../../types/order.ts'
import type { Product } from '../../types/product.ts'

export const MAXIMO_ITEMS = 20
export const MAXIMO_POR_LINEA = 10

// Lo único que el checkout necesita saber de cada línea; el resto se lee del producto
export interface LineaPedido {
  productId: string
  talla: string
  cantidad: number
}

// Error con un mensaje pensado para mostrárselo al cliente tal cual
export class ErrorPedido extends Error {}

// Crea el pedido y descuenta el stock en una sola transacción:
// si dos personas compran lo último a la vez, solo una lo logra.
// Devuelve el id del pedido nuevo.
export async function crearPedido(uid: string, lineas: LineaPedido[], envio: DatosEnvio) {
  if (lineas.length === 0) throw new ErrorPedido('Tu pedido no tiene artículos.')
  if (lineas.length > MAXIMO_ITEMS) {
    throw new ErrorPedido(`Un pedido puede tener máximo ${MAXIMO_ITEMS} artículos distintos.`)
  }
  for (const linea of lineas) {
    if (!Number.isInteger(linea.cantidad) || linea.cantidad < 1 || linea.cantidad > MAXIMO_POR_LINEA) {
      throw new ErrorPedido(`La cantidad de cada artículo debe estar entre 1 y ${MAXIMO_POR_LINEA}.`)
    }
  }

  // El stock es del producto (no de la talla): sumamos lo pedido de cada producto
  const pedidas = new Map<string, number>()
  for (const linea of lineas) {
    pedidas.set(linea.productId, (pedidas.get(linea.productId) ?? 0) + linea.cantidad)
  }

  const pedidoRef = doc(collection(db, 'orders'))

  await runTransaction(db, async (transaccion) => {
    // En una transacción todas las lecturas van antes de cualquier escritura
    const productos = new Map<string, Product>()
    for (const productId of pedidas.keys()) {
      const documento = await transaccion.get(doc(db, 'products', productId))
      if (!documento.exists()) {
        throw new ErrorPedido('Uno de los productos ya no existe. Quítalo de tu pedido e inténtalo de nuevo.')
      }
      productos.set(productId, { ...documento.data(), id: documento.id } as Product)
    }

    for (const [productId, cantidad] of pedidas) {
      const producto = productos.get(productId)!
      if (producto.stock < cantidad) {
        const quedan =
          producto.stock <= 0
            ? 'ya está agotado'
            : `solo quedan ${producto.stock} ${producto.stock === 1 ? 'unidad' : 'unidades'}`
        throw new ErrorPedido(`No hay stock suficiente de "${producto.nombre}": ${quedan}.`)
      }
    }

    // Nombre, precio e imagen salen del producto, no del carrito (pudo cambiar o ser alterado)
    const items: OrderItem[] = lineas.map((linea) => {
      const producto = productos.get(linea.productId)!
      return {
        productId: linea.productId,
        nombre: producto.nombre,
        precio: producto.precio,
        imagen: producto.imagen,
        talla: linea.talla,
        cantidad: linea.cantidad,
      }
    })
    const total = items.reduce((suma, item) => suma + item.precio * item.cantidad, 0)

    for (const [productId, cantidad] of pedidas) {
      const producto = productos.get(productId)!
      // Solo el campo stock: las reglas no dejan tocar nada más
      transaccion.update(doc(db, 'products', productId), { stock: producto.stock - cantidad })
    }

    transaccion.set(pedidoRef, {
      usuarioId: uid,
      items,
      total,
      envio,
      metodoPago: 'contraentrega',
      estado: 'pendiente',
      creadoEn: serverTimestamp(),
    })
  })

  return pedidoRef.id
}

// Trae un pedido por su id (las reglas solo dejan leer los propios). Si no existe, null.
export async function getPedido(id: string): Promise<Order | null> {
  const documento = await getDoc(doc(db, 'orders', id))
  if (!documento.exists()) return null
  return { ...documento.data(), id: documento.id } as Order
}
