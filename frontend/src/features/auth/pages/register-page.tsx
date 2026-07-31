import { RegisterForm } from '../components/register-form'

export function RegisterPage(): JSX.Element {
  return (
    <div>
      <h2 className="mb-2 text-xl font-bold text-secondary-900">
        Crear una cuenta
      </h2>
      <p className="mb-6 text-sm text-secondary-500">
        Regístrate para comenzar a usar Legal AI Bolivia
      </p>
      <RegisterForm />
    </div>
  )
}
