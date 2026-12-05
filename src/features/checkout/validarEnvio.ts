import type { DatosEnvio } from '../../types/order.ts'

export type ErroresEnvio = Partial<Record<keyof DatosEnvio, string>>

// Quita espacios, guiones y paréntesis: "300 123-4567" -> "3001234567"
export function limpiarTelefono(telefono: string) {
  return telefono.replace(/[\s\-()]/g, '')
}

// Deja los datos listos para guardar (sin espacios de más)
export function normalizarEnvio(envio: DatosEnvio): DatosEnvio {
  return {
    nombre: envio.nombre.trim(),
    telefono: limpiarTelefono(envio.telefono),
    direccion: envio.direccion.trim(),
    barrio: envio.barrio.trim(),
    indicaciones: envio.indicaciones.trim(),
  }
}

// Devuelve un mensaje por cada campo con problema (vacío si todo está bien)
export function validarEnvio(envio: DatosEnvio): ErroresEnvio {
  const datos = normalizarEnvio(envio)
  const errores: ErroresEnvio = {}

  if (datos.nombre.length < 3) errores.nombre = 'Escribe el nombre de quien recibe.'
  else if (datos.nombre.length > 80) errores.nombre = 'El nombre es muy largo (máximo 80 caracteres).'

  // Celular colombiano: 10 dígitos y empieza por 3
  if (datos.telefono === '') errores.telefono = 'Escribe un celular de contacto.'
  else if (!/^3\d{9}$/.test(datos.telefono)) {
    errores.telefono = 'El celular debe tener 10 dígitos y empezar por 3 (p. ej. 3001234567).'
  }

  if (datos.direccion.length < 5) errores.direccion = 'Escribe la dirección completa (p. ej. Calle 45 # 13-20).'
  else if (datos.direccion.length > 120) errores.direccion = 'La dirección es muy larga (máximo 120 caracteres).'

  if (datos.barrio.length < 2) errores.barrio = 'Escribe el barrio.'
  else if (datos.barrio.length > 60) errores.barrio = 'El barrio es muy largo (máximo 60 caracteres).'

  if (datos.indicaciones.length > 200) {
    errores.indicaciones = 'Las indicaciones son muy largas (máximo 200 caracteres).'
  }

  return errores
}
