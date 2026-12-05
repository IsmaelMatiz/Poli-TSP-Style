import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../../lib/firebase.ts'
import useTitulo from '../../lib/useTitulo.ts'
import authErrors from './authErrors.ts'
import fromPath from './fromPath.ts'

const inputClass =
  'w-full rounded-2xl border border-borders bg-main-bg px-4 py-2.5 outline-none focus:border-verde focus:ring-2 focus:ring-verde/20'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  useTitulo('Iniciar sesión')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (email.trim() === '' || password === '') {
      setError('Escribe tu correo y tu contraseña.')
      return
    }

    setSending(true)
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password)
      navigate(fromPath(location), { replace: true })
    } catch (err) {
      setError(authErrors(err))
      setSending(false)
    }
  }

  return (
    <section className="mx-auto mt-8 w-full max-w-md rounded-[28px] border border-borders bg-card-bg p-8 shadow-sm">
      <h1 className="text-2xl font-semibold">Iniciar sesión</h1>
      <p className="mt-1 text-sm text-secondary-color">Ingresa para ver tu bolsa y hacer pedidos.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="login-email" className="text-sm font-medium">Correo</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="login-password" className="text-sm font-medium">Contraseña</label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </div>

        {error && (
          <p role="alert" className="rounded-2xl bg-cat-pants px-4 py-2 text-sm">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={sending}
          className="rounded-full bg-verde px-6 py-3 font-semibold text-main-bg hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {sending ? 'Ingresando...' : 'Ingresar'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-secondary-color">
        ¿No tienes cuenta?{' '}
        <Link to="/registro" state={location.state} className="font-semibold text-verde underline">
          Crea una aquí
        </Link>
      </p>
    </section>
  )
}

export default Login
