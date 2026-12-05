import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'

interface SearchBarProps {
  // Texto con el que empieza el campo (en /buscar es lo que ya se buscó)
  valorInicial?: string
  // En /buscar se pasa para buscar sin perder los filtros elegidos (y permite texto vacío)
  alBuscar?: (texto: string) => void
}

function SearchBar({ valorInicial = '', alBuscar }: SearchBarProps) {
  const navigate = useNavigate()
  const [texto, setTexto] = useState(valorInicial)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const busqueda = texto.trim()
    if (alBuscar) {
      alBuscar(busqueda)
      return
    }
    // Si no escribió nada, no hacemos nada
    if (busqueda === '') return
    navigate(`/buscar?${new URLSearchParams({ q: busqueda })}`)
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="flex items-center gap-2 rounded-full border border-borders bg-card-bg p-1.5 pl-5 focus-within:border-verde focus-within:ring-2 focus-within:ring-verde/20"
    >
      <label htmlFor="search-q" className="sr-only">
        Buscar productos
      </label>
      <input
        id="search-q"
        type="search"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Busca camisas, jeans, botas…"
        className="min-w-0 flex-1 bg-transparent py-2 outline-none placeholder:text-secondary-soft"
      />
      <button
        type="submit"
        className="shrink-0 rounded-full bg-ambar px-6 py-2.5 font-semibold text-verde hover:bg-ambar-oscuro"
      >
        Buscar
      </button>
    </form>
  )
}

export default SearchBar
