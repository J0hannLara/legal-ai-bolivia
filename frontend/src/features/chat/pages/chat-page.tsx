import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useChat } from '../hooks/use-chat'
import { ChatWindow } from '../components/chat-window'
import { chatApi } from '../services/chat-api'
import { Spinner } from '@/components/base/spinner'

export function ChatPage(): JSX.Element {
  const { conversationId } = useParams<{ conversationId: string }>()
  const { messages, sendMessage, loadConversation, isLoading, error } = useChat()

  const { data: conversationData, isLoading: isLoadingConversation } = useQuery({
    queryKey: ['conversation', conversationId],
    queryFn: () => chatApi.getConversation(conversationId!),
    enabled: !!conversationId,
  })

  useEffect(() => {
    if (conversationData) {
      loadConversation(conversationData.messages, conversationData.conversation)
    }
  }, [conversationData, loadConversation])

  if (isLoadingConversation) {
    return (
      <div className="flex h-[calc(100vh-72px)] items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-72px)] flex-col">
      <ChatWindow
        messages={messages}
        onSend={sendMessage}
        isLoading={isLoading}
        error={error}
      />
    </div>
  )
}
