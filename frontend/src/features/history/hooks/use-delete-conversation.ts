import { useMutation, useQueryClient } from '@tanstack/react-query'
import { conversationsApi } from '../services/conversations-api'

export function useDeleteConversation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: conversationsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    },
  })
}
