# PoliStyle

Catálogo virtual de ropa para hombre y mujer (camisas, pantalones y zapatos). El cliente explora el catálogo, busca y filtra productos, arma su carrito y hace el pedido con **pago contra entrega en efectivo**, con envíos a Bogotá.

Proyecto académico de la materia TSP, Politécnico Grancolombiano.

## Tecnologías

| Para qué | Qué usamos |
| --- | --- |
| Interfaz | React 19 + TypeScript |
| Herramienta de desarrollo y build | Vite |
| Estilos | Tailwind CSS v4 (con un tema propio de colores) |
| Rutas | React Router |
| Usuarios y datos | Firebase (Authentication y Firestore) |
| Publicación | Firebase Hosting (sitio: `poli-tsp-catalogo-virtual.web.app`) |
| Gestor de paquetes | **yarn** (no usar npm) |

## Requisitos

- [Node.js](https://nodejs.org) 22 o superior.
- yarn (`npm install -g yarn` solo esa vez, si no lo tienes).
- Git.

## Instalación

```bash
git clone https://github.com/IsmaelMatiz/Poli-TSP-Style.git
cd Poli-TSP-Style
yarn
```

## Configuración (Firebase)

Las llaves de Firebase **no están en el repositorio**. Ismael las pasa por privado en un archivo `.env.local`.

1. Copia ese archivo a la raíz del proyecto, junto a `package.json`.
2. No lo subas a Git (ya está en `.gitignore`).

Si no tienes el archivo, usa `.env.example` como guía: tiene los nombres de las variables sin valores.

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

### Probar con los emuladores (sin tocar Firebase real)

Para probar registro, inicio de sesión y Firestore sin crear usuarios ni datos en el proyecto real, se pueden usar los emuladores de Firebase en tu computador (necesitan Java instalado).

1. En una terminal, arranca los emuladores de Authentication y Firestore:

   ```bash
   yarn emulators
   ```

   La consola de los emuladores queda en http://127.0.0.1:4000 (ahí se ven los usuarios creados).

2. En tu `.env.local` agrega la línea `VITE_USE_EMULATORS=true` (está comentada en `.env.example`).
3. En otra terminal, corre `yarn dev`.
4. (Opcional) Para tener productos en ese Firestore local, con los emuladores andando corre `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 yarn seed`.

Si el puerto 8080 ya lo usa otro programa en tu computador, cambia el puerto de `firestore` en `firebase.json` (solo en tu copia, sin subir ese cambio) y agrega en tu `.env.local` la línea `VITE_FIRESTORE_EMULATOR_PORT=<puerto>` (también está comentada en `.env.example`). Usa ese mismo puerto en `FIRESTORE_EMULATOR_HOST` al correr el seed. Si no la pones, se usa 8080. Lo mismo para el emulador de Auth: cambia el puerto de `auth` y usa `VITE_AUTH_EMULATOR_PORT=<puerto>` (por defecto 9099).

Para volver a usar Firebase real, quita la línea `VITE_USE_EMULATORS=true` (o ponla en `false`) y reinicia `yarn dev`. Los usuarios del emulador se borran al cerrarlo.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `yarn dev` | Abre el sitio en modo desarrollo (normalmente en http://localhost:5173) y se actualiza al guardar |
| `yarn build` | Revisa los tipos y genera la versión final en `dist/` |
| `yarn preview` | Sirve la versión de `dist/` para probarla |
| `yarn lint` | Revisa el código con ESLint |
| `yarn deploy` | Genera el build y lo publica en Firebase Hosting |
| `yarn deploy:rules` | Publica las reglas de Firestore |
| `yarn seed` | Carga los productos de prueba en Firestore (ver "Datos de prueba") |
| `yarn emulators` | Arranca los emuladores locales de Authentication y Firestore |

Antes de subir cambios, corre `yarn lint` y `yarn build`: los dos deben pasar sin errores.

## Datos de prueba (seed)

Los 24 productos de prueba (4 por cada combinación de género y tipo) están en `data/products.json` y se cargan a Firestore con `scripts/seed.mjs`. El script usa el `id` de cada producto como id del documento, así que se puede correr varias veces sin duplicar nada.

| Colección | Qué guarda |
| --- | --- |
| `products/{id}` | Un producto: `nombre`, `descripcion`, `precio` (COP), `genero` (`hombre`/`mujer`), `tipo` (`camisa`/`pantalon`/`zapatos`), `tallas`, `stock` e `imagen` (URL) |
| `users/{uid}/cart/actual` | El carrito del usuario, en un único campo `items` |
| `orders/{id}` | Pedidos (sprint 4) |

Los tipos de TypeScript están en `src/types/product.ts` y `src/types/cart.ts`.

**En el emulador** (no necesita llaves, requiere Java):

```bash
yarn firebase emulators:exec --only firestore --project poli-tsp-catalogo-virtual "FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 yarn seed"
```

**En producción** (solo Ismael): se necesita la llave de una cuenta de servicio, que se descarga en la consola de Firebase en *Configuración del proyecto → Cuentas de servicio → Generar nueva clave privada*. Guárdala **fuera** del proyecto; nunca se sube a Git.

```bash
GOOGLE_APPLICATION_CREDENTIALS=/ruta/a/llave.json yarn seed
```

## Estructura del proyecto

```
src/
├── main.tsx           # Punto de entrada: aquí se registran todas las rutas
├── App.tsx            # Página de inicio (catálogo)
├── NotFoundPage.tsx   # Página 404
├── index.css          # Tailwind y colores del tema
├── components/        # Piezas compartidas: Layout, Header, Footer
├── features/          # Una carpeta por funcionalidad
│   ├── auth/          #   Login y Register
│   ├── cart/          #   Carrito
│   ├── catalog/       #   Detalle de producto
│   └── search/        #   Búsqueda y filtros
├── lib/
│   ├── firebase.ts    # Conexión a Firebase (exporta auth y db)
│   ├── products.ts    # getProducts() y getProductById(id)
│   └── format.ts      # formatPrice(): precios en pesos colombianos
└── types/             # Tipos compartidos: Product y CartItem
data/products.json     # Productos de prueba para el seed
scripts/seed.mjs       # Carga los productos en Firestore
```

## Rutas

| Ruta | Página |
| --- | --- |
| `/` | Inicio / catálogo |
| `/producto/:id` | Detalle de un producto |
| `/buscar` | Búsqueda |
| `/carrito` | Carrito de compras |
| `/ingresar` | Iniciar sesión |
| `/registro` | Crear cuenta |
| cualquier otra | Página 404 |

Todas las páginas comparten el **Layout** (Header arriba, Footer abajo y el contenido en medio).

## Convenciones del equipo

- **El nombre del archivo es el mismo que el de la función.** `Cart.tsx` contiene `function Cart()`.
- **Siempre `export default`** en páginas y componentes.
- Los imports llevan la extensión: `import Cart from './features/cart/Cart.tsx'`.
- Cada quien trabaja dentro de la carpeta de su funcionalidad en `src/features/`.
- Para moverse entre páginas se usa `Link` de `react-router`, nunca `<a href>` (el `<a>` recarga todo el sitio).
- Los colores salen del tema de `src/index.css`, no se escriben colores sueltos.

### Colores del tema

Se usan como clases de Tailwind (`bg-verde`, `text-ambar`, `border-borders`...):

| Nombre | Uso |
| --- | --- |
| `verde` | Texto principal, botones oscuros |
| `ambar` | Botones de acción |
| `main-bg` | Fondo de la página |
| `second-bg` | Fondos de secciones |
| `nav-pill` | Menú de navegación |
| `borders` | Bordes |
| `secondary-color` | Texto secundario |
| `cat-shirt`, `cat-pants`, `cat-shoes` | Tarjetas de cada categoría |
| `card-bg` | Fondo de tarjetas y formularios (blanco) |

## Cómo trabajamos con Git

- `main`: lo que está estable.
- `develop`: donde se junta el trabajo del equipo.
- Cada tarea va en su propia rama que sale de `develop`, y se une con un Pull Request.
- No se sube `package-lock.json` (usamos `yarn.lock`) ni el `.env.local`.

```bash
git checkout develop
git pull
git checkout -b nombre-de-tu-rama
# ... trabajas y haces commits ...
git push -u origin nombre-de-tu-rama
```

## Publicación (Firebase Hosting)

El sitio se publica en Firebase Hosting con el proyecto `poli-tsp-catalogo-virtual` (ya configurado en `.firebaserc` y `firebase.json`).

**Dirección del sitio:** https://poli-tsp-catalogo-virtual.web.app

Pasos para publicar:

1. Ten el archivo `.env.local` en la raíz del proyecto. Las variables `VITE_...` se **incrustan en el build**: si falta el archivo, el sitio publicado no podrá conectarse a Firebase.
2. Inicia sesión en Firebase con una cuenta que tenga acceso al proyecto (solo la primera vez en cada computador):

   ```bash
   yarn firebase login
   ```

3. Publica el sitio (genera `dist/` y la sube):

   ```bash
   yarn deploy
   ```

4. Si cambiaste `firestore.rules`, publica también las reglas:

   ```bash
   yarn deploy:rules
   ```

Cómo está configurado:

- Es una aplicación de una sola página: cualquier ruta (por ejemplo `/producto/abc`) devuelve `index.html`, así que recargar no da error 404.
- Los archivos de `assets/` (tienen un código en el nombre que cambia en cada build) se guardan en caché un año; `index.html` no se guarda, para que siempre se vea la última versión.

Para probar la versión final en tu computador antes de publicar: `yarn build` y luego `yarn firebase emulators:start --only hosting` (abre http://127.0.0.1:5000).

## Qué conviene aprender

Para trabajar en el proyecto, repasa estos temas con la documentación oficial:

- **React:** componentes, `props`, `useState` y `useEffect`. [react.dev](https://react.dev)
- **React Router:** `Route`, `Link`, `Outlet` y `useParams` (leer el `:id` de la URL). [reactrouter.com](https://reactrouter.com)
- **Tailwind CSS:** cómo se escriben las clases (`p-4`, `flex`, `md:grid-cols-3`...). [tailwindcss.com](https://tailwindcss.com)
- **Firebase:** iniciar sesión con Authentication y leer datos de Firestore. [firebase.google.com/docs](https://firebase.google.com/docs)
- **Git:** ramas, commits y Pull Requests.
