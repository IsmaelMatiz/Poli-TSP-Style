import type { Product } from '../../types/product.ts'

// Pasa el texto a minúsculas y le quita las tildes: "Pantalón" -> "pantalon"
export function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

// Devuelve true si el producto coincide con lo que se buscó.
// Se busca en el nombre y en la descripción, sin distinguir mayúsculas ni tildes.
// Si se escriben varias palabras ("jean claro"), tienen que aparecer todas.
function matchProduct(product: Product, busqueda: string): boolean {
  const palabras = normalizar(busqueda).split(/\s+/).filter((p) => p !== '')
  if (palabras.length === 0) return false

  const texto = normalizar(`${product.nombre} ${product.descripcion}`)
  return palabras.every((palabra) => texto.includes(palabra))
}

export default matchProduct
