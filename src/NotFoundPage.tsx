import { Link } from 'react-router'
import useTitulo from './lib/useTitulo.ts'

function NotFoundPage() {
  useTitulo('Página no encontrada')

  return (
    <section className="tarjeta-estado">
      <p aria-hidden="true" className="font-display text-5xl font-bold text-ambar-oscuro">
        404
      </p>
      <h1 className="font-display text-2xl font-semibold">No encontramos esta página</h1>
      <p className="text-secondary-color">
        Puede que el enlace esté mal escrito o que la página ya no exista.
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primario">
          Ir al inicio
        </Link>
        <Link to="/buscar" className="btn-secundario">
          Buscar productos
        </Link>
      </div>
    </section>
  )
}

export default NotFoundPage
