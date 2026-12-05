import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '../../lib/firebase.ts'
import type { Order } from '../../types/order.ts'

// Milisegundos de creación del pedido. Justo después de crearlo, creadoEn
// puede venir null (el servidor aún no asigna la hora): lo tratamos como el más reciente.
function momentoDe(pedido: Order): number {
  return pedido.creadoEn ? pedido.creadoEn.toMillis() : Number.POSITIVE_INFINITY
}

// Trae los pedidos del usuario, del más reciente al más antiguo.
// Sin orderBy en la consulta para no necesitar un índice compuesto;
// las reglas exigen el filtro por usuarioId para poder listar.
export async function getMisPedidos(uid: string): Promise<Order[]> {
  const consulta = query(collection(db, 'orders'), where('usuarioId', '==', uid))
  const resultado = await getDocs(consulta)
  const pedidos = resultado.docs.map((d) => ({ ...d.data(), id: d.id }) as Order)
  return pedidos.sort((a, b) => momentoDe(b) - momentoDe(a))
}
