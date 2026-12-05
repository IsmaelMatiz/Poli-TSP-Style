import type { Timestamp } from 'firebase/firestore'

// src/types/order.ts (lo crea la rama ft-checkout; si tu rama lo necesita, crea uno idéntico)
export type EstadoPedido = 'pendiente' | 'enviado' | 'entregado' | 'cancelado'
export interface OrderItem { productId: string; nombre: string; precio: number; imagen: string; talla: string; cantidad: number }
export interface DatosEnvio { nombre: string; telefono: string; direccion: string; barrio: string; indicaciones: string }
export interface Order {
  id: string               // id del documento (no se guarda dentro)
  usuarioId: string        // uid del dueño
  items: OrderItem[]       // 1 a 20 items, cantidad 1..10
  total: number            // suma precio*cantidad (COP)
  envio: DatosEnvio        // ciudad fija Bogotá, no se guarda ciudad
  metodoPago: 'contraentrega'
  estado: EstadoPedido     // se crea siempre 'pendiente'
  creadoEn: Timestamp      // serverTimestamp()
}
