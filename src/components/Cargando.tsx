interface CargandoProps {
  texto: string
}

// Mismo aviso de carga en todas las páginas que esperan datos
function Cargando({ texto }: CargandoProps) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 p-8 text-center text-secondary-color">
      <span
        aria-hidden="true"
        className="h-8 w-8 animate-spin rounded-full border-4 border-borders border-t-verde"
      />
      <p>{texto}</p>
    </div>
  )
}

export default Cargando
