import { LoginForm } from '../components/login-form'

export function LoginPage(): JSX.Element {
  return (
    <div>
      <h2 className="mb-2 text-xl font-bold text-secondary-900">
        Iniciar Sesión
      </h2>
      <p className="mb-6 text-sm text-secondary-500">
        Ingresa tus credenciales para acceder a tu cuenta
      </p>
      <LoginForm />
    </div>
  )
}
