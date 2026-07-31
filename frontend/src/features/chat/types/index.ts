export interface LegalReference {
  id: string
  name: string
  type: 'law' | 'article' | 'regulation' | 'decree' | 'resolution'
  articleNumber?: string
  description?: string
}

export interface Message {
  id: string
  conversationId: string
  role: 'user' | 'assistant'
  content: string
  legalReferences: LegalReference[]
  createdAt: string
}

export interface Conversation {
  id: string
  title: string
  userId: string
  createdAt: string
  updatedAt: string
  messageCount: number
}

export interface ChatSendRequest {
  conversationId?: string
  message: string
}

export interface ChatSendResponse {
  conversation: Conversation
  userMessage: Message
  assistantMessage: Message
}

export interface ConversationDetailResponse {
  conversation: Conversation
  messages: Message[]
}
