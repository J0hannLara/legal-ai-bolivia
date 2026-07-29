import apiClient from '@/services/api/client'
import type { ConversationListResponse, DeleteConversationResponse } from '../types'

export const conversationsApi = {
  list: async (page = 1, pageSize = 20): Promise<ConversationListResponse> => {
    const response = await apiClient.get<ConversationListResponse>('/conversations', {
      params: { page, pageSize },
    })
    return response.data
  },

  delete: async (conversationId: string): Promise<DeleteConversationResponse> => {
    const response = await apiClient.delete<DeleteConversationResponse>(`/conversations/${conversationId}`)
    return response.data
  },
}
