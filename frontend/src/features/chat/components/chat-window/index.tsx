import { useEffect, useRef } from 'react'
import type { Message } from '../../types'
import { MessageBubble } from '../message-bubble'
import { MessageInput } from '../message-input'
import { Spinner } from '@/components/base/spinner'

interface ChatWindowProps {
  messages: Message[]
  onSend: (message: string) => Promise<unknown>
  isLoading: boolean
  error?: Error | null
}

export function ChatWindow({ messages, onSend, isLoading, error }: ChatWindowProps): JSX.Element {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto px-4 py-6">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-100">
              <svg
                className="h-8 w-8 text-primary-800"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
                />
              </svg>
            </div>
            <h3 className="mb-2 text-xl font-semibold text-secondary-900">
              Consulta Jurídica con Inteligencia Artificial
            </h3>
            <p className="max-w-md text-secondary-500">
              Escribe tu pregunta sobre legislación boliviana y recibe una respuesta
              con referencias legales.
            </p>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-6">
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-3 rounded-2xl border border-secondary-200 bg-white px-5 py-3.5 shadow-card">
                  <Spinner size="sm" />
                  <span className="text-sm text-secondary-500">Procesando tu consulta...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {error && (
        <div className="border-t border-danger-100 bg-danger-50 px-4 py-3">
          <p className="text-center text-sm text-danger-600">
            Error al enviar el mensaje. Por favor, intenta nuevamente.
          </p>
        </div>
      )}

      <MessageInput onSend={onSend} isLoading={isLoading} />
    </div>
  )
}
