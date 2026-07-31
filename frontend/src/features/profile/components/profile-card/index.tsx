import type { User } from '@/features/auth/types'
import { Avatar } from '@/components/base/avatar'
import { Card } from '@/components/base/card'

interface ProfileCardProps {
  user: User
}

export function ProfileCard({ user }: ProfileCardProps): JSX.Element {
  return (
    <Card className="p-8">
      <div className="flex items-center gap-5">
        <Avatar name={user.name} size="lg" />
        <div>
          <h2 className="text-xl font-semibold text-secondary-900">{user.name}</h2>
          <p className="text-sm text-secondary-500">{user.email}</p>
        </div>
      </div>
      <div className="mt-8 space-y-4">
        <div className="flex items-center justify-between border-t border-secondary-200 pt-5">
          <span className="text-sm text-secondary-500">Miembro desde</span>
          <span className="text-sm font-medium text-secondary-900">
            {new Date(user.createdAt).toLocaleDateString('es-BO', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </span>
        </div>
      </div>
    </Card>
  )
}
