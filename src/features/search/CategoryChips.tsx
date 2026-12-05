import { Link } from 'react-router'

// Atajos del inicio: llevan a /buscar con el filtro ya puesto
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
    <nav aria-label="Buscar por categoría" className="mt-4 max-w-xl">
      <ul className="flex flex-wrap gap-2">
        {chips.map((c) => (
          <li key={c.texto}>
            <Link
              to={c.enlace}
              className="inline-block rounded-full border border-borders bg-card-bg px-4 py-1.5 text-sm font-medium text-secondary-color hover:border-verde hover:text-verde"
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
