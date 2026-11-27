import { collection, doc, getDoc, getDocs, orderBy, query } from 'firebase/firestore'
import { db } from './firebase.ts'
import type { Product } from '../types/product.ts'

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
