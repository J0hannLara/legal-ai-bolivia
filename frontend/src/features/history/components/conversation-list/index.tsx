import type { Conversation } from '../../types'
import { ConversationItem } from '../conversation-item'

interface ConversationListProps {
  conversations: Conversation[]
}

export function ConversationList({ conversations }: ConversationListProps): JSX.Element {
  return (
    <div className="space-y-3">
      {conversations.map((conversation) => (
        <ConversationItem key={conversation.id} conversation={conversation} />
      ))}
    </div>
  )
}
