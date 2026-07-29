import { useQuery } from '@tanstack/react-query'
import { conversationsApi } from '../services/conversations-api'

export function useConversations(page = 1) {
  return useQuery({
    queryKey: ['conversations', page],
    queryFn: () => conversationsApi.list(page),
  })
}
