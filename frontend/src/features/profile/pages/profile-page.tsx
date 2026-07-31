import { useProfile } from '../hooks/use-profile'
import { ProfileCard } from '../components/profile-card'
import { Spinner } from '@/components/base/spinner'

export function ProfilePage(): JSX.Element {
  const { data, isLoading, error } = useProfile()

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex h-64 flex-col items-center justify-center text-center">
        <p className="text-sm text-danger-600">
          Error al cargar el perfil. Por favor, intenta nuevamente.
        </p>
      </div>
    )
  }

  if (!data?.user) {
    return (
      <div className="flex h-64 flex-col items-center justify-center text-center">
        <p className="text-sm text-secondary-500">
          No se encontró información del usuario.
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold text-secondary-900">
        Mi Perfil
      </h1>
      <p className="mb-8 text-sm text-secondary-500">
        Información de tu cuenta
      </p>
      <ProfileCard user={data.user} />
    </div>
  )
}
