import apiClient from '@/services/api/client'
import type { ChatSendRequest, ChatSendResponse, ConversationDetailResponse } from '../types'

export const chatApi = {
  sendMessage: async (data: ChatSendRequest): Promise<ChatSendResponse> => {
    const response = await apiClient.post<ChatSendResponse>('/chat/send', data)
    return response.data
  },

  getConversation: async (conversationId: string): Promise<ConversationDetailResponse> => {
    const response = await apiClient.get<ConversationDetailResponse>(`/conversations/${conversationId}`)
    return response.data
  },
}
