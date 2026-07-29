export interface Conversation {
  id: string
  title: string
  userId: string
  createdAt: string
  updatedAt: string
  messageCount: number
}

export interface ConversationListResponse {
  data: Conversation[]
  total: number
  page: number
  pageSize: number
}

export interface DeleteConversationResponse {
  success: boolean
}
