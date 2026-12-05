import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth } from 'firebase/auth'
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)

// Con VITE_USE_EMULATORS=true en .env.local se usan los emuladores locales
// (yarn emulators) en vez del proyecto real de Firebase.
// Si los puertos 8080 o 9099 están ocupados, VITE_FIRESTORE_EMULATOR_PORT y
// VITE_AUTH_EMULATOR_PORT permiten cambiarlos.
if (import.meta.env.VITE_USE_EMULATORS === 'true') {
  const firestorePort = Number(import.meta.env.VITE_FIRESTORE_EMULATOR_PORT) || 8080
  const authPort = Number(import.meta.env.VITE_AUTH_EMULATOR_PORT) || 9099
  connectAuthEmulator(auth, `http://127.0.0.1:${authPort}`, { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', firestorePort)
}
