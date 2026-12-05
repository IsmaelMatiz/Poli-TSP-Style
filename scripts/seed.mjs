// Carga los productos de data/products.json en la colección "products" de Firestore.
//
// Emulador:   FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 yarn seed
// Producción: GOOGLE_APPLICATION_CREDENTIALS=/ruta/a/llave.json yarn seed
//
// Usa el "id" de cada producto como id del documento y "set", así que se puede
// correr varias veces sin duplicar nada.
import { readFile } from 'node:fs/promises'
import { initializeApp, applicationDefault } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

const PROJECT_ID = 'poli-tsp-catalogo-virtual'

const usaEmulador = Boolean(process.env.FIRESTORE_EMULATOR_HOST)

if (!usaEmulador && !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.error(
    'Falta configurar el destino. Usa FIRESTORE_EMULATOR_HOST para el emulador ' +
      'o GOOGLE_APPLICATION_CREDENTIALS con la ruta a la llave de la cuenta de servicio.',
  )
  process.exit(1)
}

// Con el emulador no hacen falta credenciales; en producción se leen de la llave.
initializeApp(usaEmulador ? { projectId: PROJECT_ID } : { credential: applicationDefault(), projectId: PROJECT_ID })

const db = getFirestore()

const archivo = new URL('../data/products.json', import.meta.url)
const productos = JSON.parse(await readFile(archivo, 'utf8'))

const lote = db.batch()
for (const producto of productos) {
  const { id, ...datos } = producto
  lote.set(db.collection('products').doc(id), datos)
}
await lote.commit()

const destino = usaEmulador ? `emulador (${process.env.FIRESTORE_EMULATOR_HOST})` : `proyecto ${PROJECT_ID}`
console.log(`Se cargaron ${productos.length} productos en ${destino}.`)

// Resumen para revisar de un vistazo que el catálogo quedó balanceado.
const conteo = {}
for (const { genero, tipo } of productos) {
  const clave = `${genero} / ${tipo}`
  conteo[clave] = (conteo[clave] ?? 0) + 1
}
for (const [clave, cantidad] of Object.entries(conteo).sort()) {
  console.log(`  ${clave}: ${cantidad}`)
}
const agotados = productos.filter((producto) => producto.stock === 0).map((producto) => producto.id)
console.log(`  Agotados: ${agotados.length ? agotados.join(', ') : 'ninguno'}`)
