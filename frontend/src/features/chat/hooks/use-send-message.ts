import { useMutation, useQueryClient } from '@tanstack/react-query'
import { chatApi } from '../services/chat-api'
import type { ChatSendRequest, ChatSendResponse } from '../types'

export function useSendMessage() {
  const queryClient = useQueryClient()

  return useMutation<ChatSendResponse, Error, ChatSendRequest>({
    mutationFn: chatApi.sendMessage,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
      queryClient.invalidateQueries({ queryKey: ['conversation', data.conversation.id] })
    },
  })
}
