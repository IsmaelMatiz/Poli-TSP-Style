export type Genero = 'hombre' | 'mujer'
export type Tipo = 'camisa' | 'pantalon' | 'zapatos'

export interface Product {
  id: string // = id del documento, slug (p. ej. 'camisa-oxford-blanca')
  nombre: string
  descripcion: string
  precio: number // COP, entero
  genero: Genero
  tipo: Tipo
  tallas: string[] // ropa: ['S','M','L','XL']; zapatos: ['38','39',...]
  stock: number // unidades disponibles (total)
  imagen: string // URL https
}
