import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema, type LoginInput } from '../../schemas/login-schema'
import { useLogin } from '../../hooks/use-login'
import { Button } from '@/components/base/button'
import { Input } from '@/components/base/input'

export function LoginForm(): JSX.Element {
  const loginMutation = useLogin()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
  })

  const onSubmit = (data: LoginInput) => {
    loginMutation.mutate(data)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <Input
        label="Email"
        type="email"
        placeholder="tu@email.com"
        error={errors.email?.message}
        {...register('email')}
      />

      <Input
        label="Contraseña"
        type="password"
        placeholder="••••••••"
        error={errors.password?.message}
        {...register('password')}
      />

      {loginMutation.isError && (
        <div className="rounded-xl bg-danger-50 p-3 text-sm text-danger-600" role="alert">
          {loginMutation.error?.message || 'Credenciales inválidas. Intenta nuevamente.'}
        </div>
      )}

      <Button
        type="submit"
        isLoading={loginMutation.isPending}
        className="w-full"
      >
        Iniciar Sesión
      </Button>

      <p className="text-center text-sm text-secondary-500">
        ¿No tienes una cuenta?{' '}
        <a href="/register" className="font-medium text-primary-800 hover:text-primary-700 transition-colors duration-150">
          Crear cuenta
        </a>
      </p>
    </form>
  )
}
