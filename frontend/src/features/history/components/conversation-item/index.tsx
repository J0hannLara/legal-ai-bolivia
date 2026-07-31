import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Conversation } from '../../types'
import { useDeleteConversation } from '../../hooks/use-delete-conversation'
import { Button } from '@/components/base/button'
import { Dialog } from '@/components/base/dialog'

interface ConversationItemProps {
  conversation: Conversation
}

export function ConversationItem({ conversation }: ConversationItemProps): JSX.Element {
  const navigate = useNavigate()
  const deleteMutation = useDeleteConversation()
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const handleDelete = () => {
    deleteMutation.mutate(conversation.id, {
      onSuccess: () => {
        setShowDeleteDialog(false)
      },
    })
  }

  const formattedDate = new Date(conversation.updatedAt).toLocaleDateString('es-BO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return (
    <>
      <div className="group flex items-center justify-between rounded-2xl border border-secondary-200 bg-white p-4 shadow-card transition-all duration-200 hover:shadow-card-hover">
        <button
          onClick={() => navigate(`/chat/${conversation.id}`)}
          className="flex-1 text-left"
        >
          <h3 className="font-medium text-secondary-900 line-clamp-1">
            {conversation.title}
          </h3>
          <p className="mt-1 text-sm text-secondary-500">
            {conversation.messageCount} mensajes · {formattedDate}
          </p>
        </button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowDeleteDialog(true)}
          aria-label={`Eliminar conversación: ${conversation.title}`}
          className="opacity-0 group-hover:opacity-100 transition-opacity duration-150"
        >
          <svg className="h-4 w-4 text-secondary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
          </svg>
        </Button>
      </div>

      <Dialog
        open={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        title="Eliminar conversación"
      >
        <p className="text-sm text-secondary-500">
          ¿Estás seguro de que deseas eliminar esta conversación? Esta acción no se puede deshacer.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button
            variant="secondary"
            onClick={() => setShowDeleteDialog(false)}
            disabled={deleteMutation.isPending}
          >
            Cancelar
          </Button>
          <Button
            variant="danger"
            onClick={handleDelete}
            isLoading={deleteMutation.isPending}
          >
            Eliminar
          </Button>
        </div>
      </Dialog>
    </>
  )
}
