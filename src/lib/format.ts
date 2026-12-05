const cop = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
})

// 129900 -> "$ 129.900"
export function formatPrice(precio: number): string {
  return cop.format(precio)
}

// Los ids automáticos de los pedidos son largos: se muestra solo el inicio.
// Se usa igual en la confirmación y en Mis pedidos para que el cliente lo reconozca.
export function numeroPedido(id: string): string {
  return id.slice(0, 8).toUpperCase()
}
