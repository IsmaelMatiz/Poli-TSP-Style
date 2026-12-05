// Pruebas de las reglas de Firestore contra el emulador.
// Uso: yarn test:rules (levanta el emulador y corre este archivo).
// El puerto se toma de FIRESTORE_EMULATOR_HOST, que pone emulators:exec;
// si se corre a mano con el emulador ya levantado, exportar esa variable.
const { describe, it, before, beforeEach, after } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails
} = require('@firebase/rules-unit-testing');

const {
  doc,
  collection,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  Timestamp,
  runTransaction,
  writeBatch
} = require('firebase/firestore');

const [hostEmulador, puertoEmulador] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');

let entorno;

// Contextos: alice y bob autenticados, y un visitante sin sesión
const dbDe = (uid) => entorno.authenticatedContext(uid).firestore();
const dbAnonima = () => entorno.unauthenticatedContext().firestore();

const productoBase = {
  nombre: 'Camisa de lino',
  descripcion: 'Camisa fresca',
  precio: 89000,
  genero: 'hombre',
  tipo: 'camisa',
  tallas: ['S', 'M', 'L'],
  stock: 5,
  imagen: 'https://example.com/camisa.jpg'
};

const itemBase = {
  productId: 'camisa-lino',
  nombre: 'Camisa de lino',
  precio: 89000,
  imagen: 'https://example.com/camisa.jpg',
  talla: 'M',
  cantidad: 2
};

const envioBase = {
  nombre: 'Alice Pérez',
  telefono: '3001234567',
  direccion: 'Calle 1 # 2-3',
  barrio: 'Chapinero',
  indicaciones: ''
};

// Pedido válido para el uid dado; los cambios sobrescriben campos
function pedidoDe(uid, cambios = {}) {
  return {
    usuarioId: uid,
    items: [itemBase],
    total: 178000,
    envio: envioBase,
    metodoPago: 'contraentrega',
    estado: 'pendiente',
    creadoEn: serverTimestamp(),
    ...cambios
  };
}

// Escribe datos iniciales saltándose las reglas
async function sembrar(ruta, datos) {
  await entorno.withSecurityRulesDisabled(async (contexto) => {
    await setDoc(doc(contexto.firestore(), ...ruta), datos);
  });
}

before(async () => {
  entorno = await initializeTestEnvironment({
    projectId: 'demo-polistyle',
    firestore: {
      host: hostEmulador,
      port: Number(puertoEmulador),
      rules: fs.readFileSync(path.join(__dirname, '..', 'firestore.rules'), 'utf8')
    }
  });
});

beforeEach(async () => {
  await entorno.clearFirestore();
  await sembrar(['products', 'camisa-lino'], productoBase);
});

after(async () => {
  await entorno.cleanup();
});

describe('products', () => {
  it('cualquiera puede leer un producto y listar el catálogo', async () => {
    await assertSucceeds(getDoc(doc(dbAnonima(), 'products', 'camisa-lino')));
    await assertSucceeds(getDocs(collection(dbAnonima(), 'products')));
    await assertSucceeds(getDoc(doc(dbDe('alice'), 'products', 'camisa-lino')));
  });

  it('un usuario autenticado puede bajar el stock', async () => {
    await assertSucceeds(updateDoc(doc(dbDe('alice'), 'products', 'camisa-lino'), { stock: 3 }));
  });

  it('puede dejar el stock exactamente en 0', async () => {
    await assertSucceeds(updateDoc(doc(dbDe('alice'), 'products', 'camisa-lino'), { stock: 0 }));
  });

  it('un visitante sin sesión no puede tocar el stock', async () => {
    await assertFails(updateDoc(doc(dbAnonima(), 'products', 'camisa-lino'), { stock: 3 }));
  });

  it('no se puede bajar el stock a negativo', async () => {
    await assertFails(updateDoc(doc(dbDe('alice'), 'products', 'camisa-lino'), { stock: -1 }));
  });

  it('no se puede subir ni dejar igual el stock', async () => {
    const producto = doc(dbDe('alice'), 'products', 'camisa-lino');
    await assertFails(updateDoc(producto, { stock: 10 }));
    await assertFails(updateDoc(producto, { stock: 5 }));
  });

  it('el stock debe ser entero', async () => {
    const producto = doc(dbDe('alice'), 'products', 'camisa-lino');
    await assertFails(updateDoc(producto, { stock: 2.5 }));
    await assertFails(updateDoc(producto, { stock: '2' }));
  });

  it('no se puede cambiar el precio ni otros campos', async () => {
    const producto = doc(dbDe('alice'), 'products', 'camisa-lino');
    await assertFails(updateDoc(producto, { precio: 1000 }));
    await assertFails(updateDoc(producto, { stock: 4, precio: 1000 }));
    await assertFails(updateDoc(producto, { stock: 4, oferta: true }));
  });

  it('no se pueden crear ni borrar productos', async () => {
    await assertFails(setDoc(doc(dbDe('alice'), 'products', 'nuevo'), productoBase));
    await assertFails(setDoc(doc(dbAnonima(), 'products', 'nuevo'), productoBase));
    await assertFails(deleteDoc(doc(dbDe('alice'), 'products', 'camisa-lino')));
  });
});

describe('users/{uid}/cart', () => {
  const rutaCarrito = ['users', 'alice', 'cart', 'actual'];

  it('el dueño puede crear, leer, actualizar y borrar su carrito', async () => {
    const carrito = doc(dbDe('alice'), ...rutaCarrito);
    await assertSucceeds(setDoc(carrito, { items: [] }));
    await assertSucceeds(getDoc(carrito));
    await assertSucceeds(setDoc(carrito, { items: [itemBase] }));
    await assertSucceeds(updateDoc(carrito, { items: [] }));
    await assertSucceeds(deleteDoc(carrito));
  });

  it('otro usuario no puede leer ni escribir el carrito ajeno', async () => {
    await sembrar(rutaCarrito, { items: [itemBase] });
    const carritoAjeno = doc(dbDe('bob'), ...rutaCarrito);
    await assertFails(getDoc(carritoAjeno));
    await assertFails(setDoc(carritoAjeno, { items: [] }));
    await assertFails(deleteDoc(carritoAjeno));
  });

  it('un visitante sin sesión no puede usar carritos', async () => {
    await sembrar(rutaCarrito, { items: [] });
    await assertFails(getDoc(doc(dbAnonima(), ...rutaCarrito)));
    await assertFails(setDoc(doc(dbAnonima(), ...rutaCarrito), { items: [] }));
  });

  it('solo se permite el documento "actual"', async () => {
    const db = dbDe('alice');
    await assertFails(setDoc(doc(db, 'users', 'alice', 'cart', 'otro'), { items: [] }));
    await assertFails(getDoc(doc(db, 'users', 'alice', 'cart', 'otro')));
  });

  it('items debe ser una lista de hasta 50 elementos', async () => {
    const carrito = doc(dbDe('alice'), ...rutaCarrito);
    await assertFails(setDoc(carrito, { items: 'camisa' }));
    await assertFails(setDoc(carrito, { items: Array(51).fill(itemBase) }));
    await assertSucceeds(setDoc(carrito, { items: Array(50).fill(itemBase) }));
  });

  it('no acepta campos extra ni carrito sin items', async () => {
    const carrito = doc(dbDe('alice'), ...rutaCarrito);
    await assertFails(setDoc(carrito, { items: [], total: 0 }));
    await assertFails(setDoc(carrito, {}));
  });

  it('cualquier otra ruta bajo users está bloqueada', async () => {
    const db = dbDe('alice');
    await assertFails(setDoc(doc(db, 'users', 'alice'), { nombre: 'Alice' }));
    await assertFails(getDoc(doc(db, 'users', 'alice')));
    await assertFails(setDoc(doc(db, 'users', 'alice', 'favoritos', 'x'), { items: [] }));
    await assertFails(getDocs(collection(db, 'users')));
  });
});

describe('orders', () => {
  it('alice puede crear su pedido con serverTimestamp', async () => {
    await assertSucceeds(addDoc(collection(dbDe('alice'), 'orders'), pedidoDe('alice')));
  });

  it('un visitante sin sesión no puede crear pedidos', async () => {
    await assertFails(addDoc(collection(dbAnonima(), 'orders'), pedidoDe('alice')));
  });

  it('no se puede crear un pedido a nombre de otro', async () => {
    await assertFails(addDoc(collection(dbDe('bob'), 'orders'), pedidoDe('alice')));
  });

  it('el pedido nace pendiente y contra entrega', async () => {
    const pedidos = collection(dbDe('alice'), 'orders');
    await assertFails(addDoc(pedidos, pedidoDe('alice', { estado: 'entregado' })));
    await assertFails(addDoc(pedidos, pedidoDe('alice', { metodoPago: 'tarjeta' })));
  });

  it('creadoEn debe ser la hora del servidor', async () => {
    const pedidos = collection(dbDe('alice'), 'orders');
    await assertFails(addDoc(pedidos, pedidoDe('alice', { creadoEn: Timestamp.fromDate(new Date('2020-01-01')) })));
    await assertFails(addDoc(pedidos, pedidoDe('alice', { creadoEn: 'hoy' })));
  });

  it('exige los campos exactos', async () => {
    const pedidos = collection(dbDe('alice'), 'orders');
    await assertFails(addDoc(pedidos, pedidoDe('alice', { pagado: true })));
    const sinTotal = pedidoDe('alice');
    delete sinTotal.total;
    await assertFails(addDoc(pedidos, sinTotal));
  });

  it('items debe tener entre 1 y 20 elementos', async () => {
    const pedidos = collection(dbDe('alice'), 'orders');
    await assertFails(addDoc(pedidos, pedidoDe('alice', { items: [] })));
    await assertFails(addDoc(pedidos, pedidoDe('alice', { items: Array(21).fill(itemBase) })));
    await assertFails(addDoc(pedidos, pedidoDe('alice', { items: 'camisa' })));
    await assertSucceeds(addDoc(pedidos, pedidoDe('alice', { items: Array(20).fill(itemBase) })));
  });

  it('total debe ser un número mayor que 0', async () => {
    const pedidos = collection(dbDe('alice'), 'orders');
    await assertFails(addDoc(pedidos, pedidoDe('alice', { total: 0 })));
    await assertFails(addDoc(pedidos, pedidoDe('alice', { total: -5 })));
    await assertFails(addDoc(pedidos, pedidoDe('alice', { total: '178000' })));
  });

  it('valida los datos de envío', async () => {
    const pedidos = collection(dbDe('alice'), 'orders');
    const conEnvio = (cambios) => pedidoDe('alice', { envio: { ...envioBase, ...cambios } });
    await assertFails(addDoc(pedidos, conEnvio({ nombre: '' })));
    await assertFails(addDoc(pedidos, conEnvio({ telefono: '123' })));
    await assertFails(addDoc(pedidos, conEnvio({ direccion: 'x'.repeat(201) })));
    await assertFails(addDoc(pedidos, conEnvio({ indicaciones: 'x'.repeat(301) })));
    await assertFails(addDoc(pedidos, conEnvio({ barrio: 7 })));
    await assertFails(addDoc(pedidos, conEnvio({ ciudad: 'Medellín' })));
    const sinBarrio = { ...envioBase };
    delete sinBarrio.barrio;
    await assertFails(addDoc(pedidos, pedidoDe('alice', { envio: sinBarrio })));
    await assertFails(addDoc(pedidos, pedidoDe('alice', { envio: 'Calle 1' })));
  });

  it('el dueño puede leer su pedido y otro usuario no', async () => {
    await sembrar(['orders', 'p1'], { ...pedidoDe('alice'), creadoEn: Timestamp.now() });
    await assertSucceeds(getDoc(doc(dbDe('alice'), 'orders', 'p1')));
    await assertFails(getDoc(doc(dbDe('bob'), 'orders', 'p1')));
    await assertFails(getDoc(doc(dbAnonima(), 'orders', 'p1')));
  });

  it('list solo funciona filtrando por el propio usuarioId', async () => {
    await sembrar(['orders', 'p1'], { ...pedidoDe('alice'), creadoEn: Timestamp.now() });
    await sembrar(['orders', 'p2'], { ...pedidoDe('bob'), creadoEn: Timestamp.now() });

    const pedidosAlice = collection(dbDe('alice'), 'orders');
    const resultado = await assertSucceeds(getDocs(query(pedidosAlice, where('usuarioId', '==', 'alice'))));
    if (resultado.size !== 1) throw new Error(`se esperaba 1 pedido y llegaron ${resultado.size}`);

    // Sin where, o pidiendo los de otro, la consulta completa se rechaza
    await assertFails(getDocs(pedidosAlice));
    await assertFails(getDocs(query(pedidosAlice, where('usuarioId', '==', 'bob'))));
    await assertFails(getDocs(query(collection(dbAnonima(), 'orders'), where('usuarioId', '==', 'alice'))));
  });

  it('nadie puede modificar ni borrar pedidos', async () => {
    await sembrar(['orders', 'p1'], { ...pedidoDe('alice'), creadoEn: Timestamp.now() });
    const pedido = doc(dbDe('alice'), 'orders', 'p1');
    await assertFails(updateDoc(pedido, { estado: 'cancelado' }));
    await assertFails(updateDoc(pedido, { total: 1000 }));
    await assertFails(deleteDoc(pedido));
    await assertFails(deleteDoc(doc(dbDe('bob'), 'orders', 'p1')));
  });
});

describe('checkout: stock + pedido', () => {
  it('la transacción del checkout descuenta stock y crea el pedido', async () => {
    const db = dbDe('alice');
    const producto = doc(db, 'products', 'camisa-lino');
    const pedido = doc(collection(db, 'orders'));

    await assertSucceeds(runTransaction(db, async (tx) => {
      const actual = await tx.get(producto);
      const stock = actual.data().stock;
      if (stock < itemBase.cantidad) throw new Error('sin stock');
      tx.update(producto, { stock: stock - itemBase.cantidad });
      tx.set(pedido, pedidoDe('alice'));
    }));

    const despues = await getDoc(doc(dbAnonima(), 'products', 'camisa-lino'));
    if (despues.data().stock !== 3) throw new Error(`stock esperado 3, quedó ${despues.data().stock}`);
    await assertSucceeds(getDoc(doc(db, 'orders', pedido.id)));
  });

  it('el batch falla completo si el pedido es inválido', async () => {
    const db = dbDe('alice');
    const lote = writeBatch(db);
    lote.update(doc(db, 'products', 'camisa-lino'), { stock: 3 });
    lote.set(doc(collection(db, 'orders')), pedidoDe('bob'));
    await assertFails(lote.commit());

    // Como el lote es atómico, el stock no se tocó
    const despues = await getDoc(doc(dbAnonima(), 'products', 'camisa-lino'));
    if (despues.data().stock !== 5) throw new Error(`stock esperado 5, quedó ${despues.data().stock}`);
  });

  it('el batch falla completo si el stock quedaría negativo', async () => {
    const db = dbDe('alice');
    const lote = writeBatch(db);
    lote.update(doc(db, 'products', 'camisa-lino'), { stock: -1 });
    lote.set(doc(collection(db, 'orders')), pedidoDe('alice'));
    await assertFails(lote.commit());
  });

  it('un visitante sin sesión no puede hacer el checkout', async () => {
    const db = dbAnonima();
    const lote = writeBatch(db);
    lote.update(doc(db, 'products', 'camisa-lino'), { stock: 3 });
    lote.set(doc(collection(db, 'orders')), pedidoDe('alice'));
    await assertFails(lote.commit());
  });
});

describe('rutas no previstas', () => {
  it('cualquier otra colección está bloqueada', async () => {
    await assertFails(getDoc(doc(dbDe('alice'), 'admins', 'alice')));
    await assertFails(setDoc(doc(dbDe('alice'), 'cupones', 'gratis'), { descuento: 100 }));
    await assertFails(getDocs(collection(dbAnonima(), 'cupones')));
  });
});
