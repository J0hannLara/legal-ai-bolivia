import { cn } from '@/utils/cn'
import type { Message } from '../../types'
import { LegalReferences } from '../legal-references'

interface MessageBubbleProps {
  message: Message
}

export function MessageBubble({ message }: MessageBubbleProps): JSX.Element {
  const isUser = message.role === 'user'

  return (
    <div className={cn('flex w-full', isUser ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[80%] px-5 py-3.5',
          isUser
            ? 'rounded-2xl bg-primary-800 text-white'
            : 'rounded-2xl border border-secondary-200 bg-white text-secondary-900 shadow-card'
        )}
      >
        <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
        {!isUser && message.legalReferences.length > 0 && (
          <LegalReferences references={message.legalReferences} />
        )}
        <p className={cn(
          'mt-2 text-xs',
          isUser ? 'text-primary-200' : 'text-secondary-400'
        )}>
          {new Date(message.createdAt).toLocaleTimeString('es-BO', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>
    </div>
  )
}
