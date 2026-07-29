import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { registerSchema, type RegisterInput } from '../../schemas/register-schema'
import { useRegister } from '../../hooks/use-register'
import { Button } from '@/components/base/button'
import { Input } from '@/components/base/input'

export function RegisterForm(): JSX.Element {
  const registerMutation = useRegister()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
  })

  const onSubmit = (data: RegisterInput) => {
    registerMutation.mutate(data)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <Input
        label="Nombre"
        placeholder="Tu nombre completo"
        error={errors.name?.message}
        {...register('name')}
      />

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

      {registerMutation.isError && (
        <div className="rounded-xl bg-danger-50 p-3 text-sm text-danger-600" role="alert">
          {registerMutation.error?.message || 'Error al crear la cuenta. Intenta nuevamente.'}
        </div>
      )}

      <Button
        type="submit"
        isLoading={registerMutation.isPending}
        className="w-full"
      >
        Crear Cuenta
      </Button>

      <p className="text-center text-sm text-secondary-500">
        ¿Ya tienes una cuenta?{' '}
        <a href="/login" className="font-medium text-primary-800 hover:text-primary-700 transition-colors duration-150">
          Iniciar sesión
        </a>
      </p>
    </form>
  )
}
