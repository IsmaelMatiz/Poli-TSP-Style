const cop = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
})

// 129900 -> "$ 129.900"
export function formatPrice(precio: number): string {
  return cop.format(precio)
}
