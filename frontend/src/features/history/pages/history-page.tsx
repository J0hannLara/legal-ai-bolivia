import { useConversations } from '../hooks/use-conversations'
import { ConversationList } from '../components/conversation-list'
import { EmptyState } from '../components/empty-state'
import { Spinner } from '@/components/base/spinner'

export function HistoryPage(): JSX.Element {
  const { data, isLoading, error } = useConversations()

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
          Error al cargar el historial. Por favor, intenta nuevamente.
        </p>
      </div>
    )
  }

  const conversations = data?.data || []

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold text-secondary-900">
        Historial de Consultas
      </h1>
      <p className="mb-8 text-sm text-secondary-500">
        Revisa tus consultas jurídicas anteriores
      </p>
      {conversations.length === 0 ? (
        <EmptyState />
      ) : (
        <ConversationList conversations={conversations} />
      )}
    </div>
  )
}
