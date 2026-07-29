import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/base/button'

export function EmptyState(): JSX.Element {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-secondary-300 py-16 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary-100">
        <svg
          className="h-8 w-8 text-secondary-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
          />
        </svg>
      </div>
      <h3 className="mb-2 text-lg font-semibold text-secondary-900">
        Sin conversaciones
      </h3>
      <p className="mb-6 max-w-sm text-secondary-500">
        Aún no has realizado ninguna consulta jurídica. Comienza una nueva conversación para obtener respuestas sobre legislación boliviana.
      </p>
      <Button onClick={() => navigate('/chat')}>
        Nueva Consulta
      </Button>
    </div>
  )
}
