import {
  collection,
  doc,
  documentId,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  where,
  type QueryConstraint,
  type QueryDocumentSnapshot,
} from 'firebase/firestore'
import { db } from './firebase.ts'
import type { Genero, Product, Tipo } from '../types/product.ts'

// Cuántos productos trae cada página del catálogo.
export const POR_PAGINA = 8

export interface FiltrosCatalogo {
  genero?: Genero | null
  tipo?: Tipo | null
}

export interface PaginaProductos {
  productos: Product[]
  // Último documento leído; se pasa a la siguiente llamada para seguir desde ahí.
  cursor: QueryDocumentSnapshot | null
  hayMas: boolean
}

// Trae todos los productos de la colección "products", ordenados por nombre.
export async function getProducts(): Promise<Product[]> {
  const consulta = query(collection(db, 'products'), orderBy('nombre'))
  const resultado = await getDocs(consulta)
  return resultado.docs.map((d) => ({ ...d.data(), id: d.id }) as Product)
}

// Trae un producto por su id. Si no existe, devuelve null.
export async function getProductById(id: string): Promise<Product | null> {
  const documento = await getDoc(doc(db, 'products', id))
  if (!documento.exists()) return null
  return { ...documento.data(), id: documento.id } as Product
}

// Trae una página de productos, filtrando por género y tipo si vienen.
// Se ordena por id del documento y no por nombre: con where + orderBy('nombre')
// Firestore pediría un índice compuesto, y por id no hace falta.
// Se pide uno de más para saber si queda otra página sin hacer otra consulta.
export async function getProductsPage(
  filtros: FiltrosCatalogo = {},
  cursor: QueryDocumentSnapshot | null = null,
): Promise<PaginaProductos> {
  const condiciones: QueryConstraint[] = []
  if (filtros.genero) condiciones.push(where('genero', '==', filtros.genero))
  if (filtros.tipo) condiciones.push(where('tipo', '==', filtros.tipo))
  condiciones.push(orderBy(documentId()))
  if (cursor) condiciones.push(startAfter(cursor))
  condiciones.push(limit(POR_PAGINA + 1))

  const resultado = await getDocs(query(collection(db, 'products'), ...condiciones))
  const docs = resultado.docs.slice(0, POR_PAGINA)
  return {
    productos: docs.map((d) => ({ ...d.data(), id: d.id }) as Product),
    cursor: docs.at(-1) ?? null,
    hayMas: resultado.docs.length > POR_PAGINA,
  }
}
