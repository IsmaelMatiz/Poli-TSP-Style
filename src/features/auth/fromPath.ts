import type { Location } from 'react-router'

// Lee la ruta que guardó ProtectedRoute en state.from (o '/' si no hay)
function fromPath(location: Location) {
  const state = location.state as { from?: Location } | null
  if (state?.from) {
    return state.from.pathname + state.from.search
  }
  return '/'
}

export default fromPath
