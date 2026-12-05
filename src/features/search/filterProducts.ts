import type { Genero, Product, Tipo } from '../../types/product.ts'
import matchProduct, { normalizar } from './matchProduct.ts'

export type Orden = 'relevancia' | 'precio-asc' | 'precio-desc' | 'nombre'

// Todo lo que se puede elegir en /buscar. null = sin ese filtro.
export interface Filtros {
  q: string
  genero: Genero | null
  tipo: Tipo | null
  min: number | null
  max: number | null
  talla: string | null
  disponible: boolean
  orden: Orden
}

export const filtrosVacios: Filtros = {
  q: '',
  genero: null,
  tipo: null,
  min: null,
  max: null,
  talla: null,
  disponible: false,
  orden: 'relevancia',
}

export const ordenes: { valor: Orden; texto: string }[] = [
  { valor: 'relevancia', texto: 'Relevancia' },
  { valor: 'precio-asc', texto: 'Precio: menor a mayor' },
  { valor: 'precio-desc', texto: 'Precio: mayor a menor' },
  { valor: 'nombre', texto: 'Nombre: A-Z' },
]

function leerGenero(valor: string | null): Genero | null {
  return valor === 'hombre' || valor === 'mujer' ? valor : null
}

function leerTipo(valor: string | null): Tipo | null {
  return valor === 'camisa' || valor === 'pantalon' || valor === 'zapatos' ? valor : null
}

// Solo enteros sin signo ("50000"); cualquier otra cosa ("abc", "-3", "1e9") se ignora
function leerPrecio(valor: string | null): number | null {
  if (valor === null || !/^\d{1,9}$/.test(valor.trim())) return null
  return Number(valor.trim())
}

function leerOrden(valor: string | null): Orden {
  return ordenes.some((o) => o.valor === valor) ? (valor as Orden) : 'relevancia'
}

// Convierte la URL en filtros. Lo que no sea válido se ignora en vez de romper la página.
export function leerFiltros(params: URLSearchParams): Filtros {
  let min = leerPrecio(params.get('min'))
  let max = leerPrecio(params.get('max'))
  // Si los pusieron al revés, los volteamos en vez de dejar la búsqueda vacía
  if (min !== null && max !== null && min > max) [min, max] = [max, min]

  const talla = (params.get('talla') ?? '').trim().toUpperCase()

  return {
    q: (params.get('q') ?? '').trim(),
    genero: leerGenero(params.get('genero')),
    tipo: leerTipo(params.get('tipo')),
    min,
    max,
    talla: talla !== '' && talla.length <= 5 ? talla : null,
    disponible: params.get('disponible') === '1',
    orden: leerOrden(params.get('orden')),
  }
}

// Lo contrario: los filtros a la URL, sin poner los que están vacíos para que quede corta
export function filtrosAParams(filtros: Filtros): URLSearchParams {
  const params = new URLSearchParams()
  if (filtros.q !== '') params.set('q', filtros.q)
  if (filtros.genero) params.set('genero', filtros.genero)
  if (filtros.tipo) params.set('tipo', filtros.tipo)
  if (filtros.min !== null) params.set('min', String(filtros.min))
  if (filtros.max !== null) params.set('max', String(filtros.max))
  if (filtros.talla) params.set('talla', filtros.talla)
  if (filtros.disponible) params.set('disponible', '1')
  if (filtros.orden !== 'relevancia') params.set('orden', filtros.orden)
  return params
}

// Cuántos filtros hay puestos (el texto y el orden no cuentan)
export function contarFiltros(filtros: Filtros): number {
  return [
    filtros.genero,
    filtros.tipo,
    filtros.min,
    filtros.max,
    filtros.talla,
    filtros.disponible || null,
  ].filter((f) => f !== null).length
}

const ordenTallasRopa = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

// Primero las tallas de ropa en su orden natural, luego las de zapatos de menor a mayor
function compararTallas(a: string, b: string): number {
  const ia = ordenTallasRopa.indexOf(a)
  const ib = ordenTallasRopa.indexOf(b)
  if (ia !== -1 || ib !== -1) {
    if (ia === -1) return 1
    if (ib === -1) return -1
    return ia - ib
  }
  return Number(a) - Number(b) || a.localeCompare(b)
}

// Las tallas que existen en el catálogo, sin repetir y ordenadas
export function tallasDisponibles(products: Product[]): string[] {
  const todas = new Set(products.flatMap((p) => p.tallas.map((t) => t.toUpperCase())))
  return [...todas].sort(compararTallas)
}

// Para "relevancia": pesa más que la palabra esté en el nombre que solo en la descripción
function puntaje(product: Product, q: string): number {
  const nombre = normalizar(product.nombre)
  const palabras = normalizar(q).split(/\s+/).filter((p) => p !== '')
  return palabras.filter((palabra) => nombre.includes(palabra)).length
}

function ordenar(products: Product[], filtros: Filtros): Product[] {
  const lista = [...products]
  switch (filtros.orden) {
    case 'precio-asc':
      return lista.sort((a, b) => a.precio - b.precio)
    case 'precio-desc':
      return lista.sort((a, b) => b.precio - a.precio)
    case 'nombre':
      return lista.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    case 'relevancia':
      // Sin texto se deja el orden del catálogo (sort es estable)
      if (filtros.q === '') return lista
      return lista.sort((a, b) => puntaje(b, filtros.q) - puntaje(a, filtros.q))
  }
}

// Aplica el texto y todos los filtros, y ordena. Sin texto se filtra todo el catálogo.
export function filtrarProductos(products: Product[], filtros: Filtros): Product[] {
  const resultado = products.filter(
    (p) =>
      (filtros.q === '' || matchProduct(p, filtros.q)) &&
      (filtros.genero === null || p.genero === filtros.genero) &&
      (filtros.tipo === null || p.tipo === filtros.tipo) &&
      (filtros.min === null || p.precio >= filtros.min) &&
      (filtros.max === null || p.precio <= filtros.max) &&
      (filtros.talla === null || p.tallas.some((t) => t.toUpperCase() === filtros.talla)) &&
      (!filtros.disponible || p.stock > 0),
  )
  return ordenar(resultado, filtros)
}
