import { useState, useCallback } from 'react'
import { useSendMessage } from './use-send-message'
import type { Message, Conversation } from '../types'

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [conversation, setConversation] = useState<Conversation | null>(null)
  const sendMessageMutation = useSendMessage()

  const sendMessage = async (content: string) => {
    const userMessage: Message = {
      id: `temp-${Date.now()}`,
      conversationId: conversation?.id || '',
      role: 'user',
      content,
      legalReferences: [],
      createdAt: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMessage])

    try {
      const response = await sendMessageMutation.mutateAsync({
        conversationId: conversation?.id,
        message: content,
      })

      setConversation(response.conversation)
      setMessages((prev) => {
        const withoutTemp = prev.filter((m) => !m.id.startsWith('temp-'))
        return [...withoutTemp, response.userMessage, response.assistantMessage]
      })

      return response
    } catch (error) {
      setMessages((prev) => prev.filter((m) => m.id !== userMessage.id))
      throw error
    }
  }

  const loadConversation = useCallback((existingMessages: Message[], existingConversation: Conversation) => {
    setMessages(existingMessages)
    setConversation(existingConversation)
  }, [])

  const resetChat = useCallback(() => {
    setMessages([])
    setConversation(null)
  }, [])

  return {
    messages,
    conversation,
    sendMessage,
    loadConversation,
    resetChat,
    isLoading: sendMessageMutation.isPending,
    error: sendMessageMutation.error,
  }
}
