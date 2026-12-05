import type { Genero, Tipo } from '../types/product.ts'

export const nombreGenero: Record<Genero, string> = {
  hombre: 'Hombre',
  mujer: 'Mujer',
}

export const nombreTipo: Record<Tipo, string> = {
  camisa: 'Camisas',
  pantalon: 'Pantalones',
  zapatos: 'Zapatos',
}

// Nombre de un filtro de género y tipo para títulos: "Camisas para mujer",
// "Todo para hombre", "Zapatos". Sin filtro devuelve null.
export function tituloFiltro(genero: Genero | null, tipo: Tipo | null): string | null {
  if (!genero && !tipo) return null
  const base = tipo ? nombreTipo[tipo] : 'Todo'
  return genero ? `${base} para ${genero}` : base
}
