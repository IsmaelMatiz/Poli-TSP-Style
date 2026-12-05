import { Link } from 'react-router'

// Atajos del inicio: llevan a /buscar con el filtro ya puesto.
// Se titulan como búsqueda para no confundirlos con las tarjetas de categoría,
// que filtran la grilla del inicio sin salir de la página.
const chips = [
  { texto: 'Todo', enlace: '/buscar' },
  { texto: 'Hombre', enlace: '/buscar?genero=hombre' },
  { texto: 'Mujer', enlace: '/buscar?genero=mujer' },
  { texto: 'Camisas', enlace: '/buscar?tipo=camisa' },
  { texto: 'Pantalones', enlace: '/buscar?tipo=pantalon' },
  { texto: 'Zapatos', enlace: '/buscar?tipo=zapatos' },
]

function CategoryChips() {
  return (
    <nav aria-labelledby="titulo-atajos" className="mt-4 max-w-xl">
      <p id="titulo-atajos" className="mb-2 text-sm font-medium text-secondary-color">
        Ir a la búsqueda:
      </p>
      <ul className="flex flex-wrap gap-2">
        {chips.map((c) => (
          <li key={c.texto}>
            <Link
              to={c.enlace}
              className="pildora text-secondary-color hover:text-verde"
            >
              {c.texto}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default CategoryChips
