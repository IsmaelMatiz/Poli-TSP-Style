import { FirebaseError } from 'firebase/app'

const messages: Record<string, string> = {
  'auth/invalid-credential': 'El correo o la contraseña no son correctos.',
  // Estos dos salen en el emulador o si la protección de correos está apagada
  'auth/wrong-password': 'El correo o la contraseña no son correctos.',
  'auth/user-not-found': 'El correo o la contraseña no son correctos.',
  'auth/email-already-in-use': 'Ya existe una cuenta con ese correo.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/invalid-email': 'El correo no es válido.',
  'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
  'auth/network-request-failed': 'No hay conexión. Revisa tu internet e inténtalo de nuevo.',
}

function authErrors(error: unknown) {
  if (error instanceof FirebaseError && messages[error.code]) {
    return messages[error.code]
  }
  return 'Ocurrió un error inesperado. Inténtalo de nuevo.'
}

export default authErrors
