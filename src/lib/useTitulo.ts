import { useEffect } from 'react'

const MARCA = 'PoliStyle'

// Pone el título de la pestaña como "<título> · PoliStyle" y lo devuelve a
// "PoliStyle" al salir de la página. Sin título queda solo la marca.
function useTitulo(titulo: string | null) {
  useEffect(() => {
    document.title = titulo ? `${titulo} · ${MARCA}` : MARCA
    return () => {
      document.title = MARCA
    }
  }, [titulo])
}

export default useTitulo
