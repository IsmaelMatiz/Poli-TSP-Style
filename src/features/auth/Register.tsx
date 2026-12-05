import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth'
import { auth } from '../../lib/firebase.ts'
import useTitulo from '../../lib/useTitulo.ts'
import authErrors from './authErrors.ts'
import fromPath from './fromPath.ts'

const inputClass =
  'w-full rounded-2xl border border-borders bg-main-bg px-4 py-2.5 outline-none focus:border-verde focus:ring-2 focus:ring-verde/20'

// Revisión sencilla: algo@algo.algo
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function Register() {
  const navigate = useNavigate()
  const location = useLocation()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  useTitulo('Crear cuenta')

  function validate() {
    if (name.trim() === '' || email.trim() === '' || password === '' || confirm === '') {
      return 'Completa todos los campos.'
    }
    if (!emailPattern.test(email.trim())) {
      return 'El correo no es válido.'
    }
    if (password.length < 6) {
      return 'La contraseña debe tener al menos 6 caracteres.'
    }
    if (password !== confirm) {
      return 'Las contraseñas no coinciden.'
    }
    return ''
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const problem = validate()
    setError(problem)
    if (problem) {
      return
    }

    setSending(true)
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password)
      await updateProfile(user, { displayName: name.trim() })
      navigate(fromPath(location), { replace: true })
    } catch (err) {
      setError(authErrors(err))
      setSending(false)
    }
  }

  return (
    <section className="mx-auto mt-8 w-full max-w-md rounded-[28px] border border-borders bg-card-bg p-8 shadow-sm">
      <h1 className="text-2xl font-semibold">Crear cuenta</h1>
      <p className="mt-1 text-sm text-secondary-color">Regístrate para guardar tu bolsa y hacer pedidos.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="register-name" className="text-sm font-medium">Nombre</label>
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="register-email" className="text-sm font-medium">Correo</label>
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="register-password" className="text-sm font-medium">Contraseña</label>
          <input
            id="register-password"
            type="password"
            autoComplete="new-password"
            aria-describedby="register-password-help"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
          <p id="register-password-help" className="text-xs text-secondary-color">Mínimo 6 caracteres.</p>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="register-confirm" className="text-sm font-medium">Confirmar contraseña</label>
          <input
            id="register-confirm"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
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
          {sending ? 'Creando cuenta...' : 'Crear cuenta'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-secondary-color">
        ¿Ya tienes cuenta?{' '}
        <Link to="/ingresar" state={location.state} className="font-semibold text-verde underline">
          Ingresa aquí
        </Link>
      </p>
    </section>
  )
}

export default Register
