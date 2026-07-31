import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { chatMessageSchema, type ChatMessageInput } from '../../schemas/chat-schema'
import { Button } from '@/components/base/button'
import { Textarea } from '@/components/base/textarea'

interface MessageInputProps {
  onSend: (message: string) => Promise<unknown>
  isLoading: boolean
  disabled?: boolean
}

export function MessageInput({ onSend, isLoading, disabled }: MessageInputProps): JSX.Element {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ChatMessageInput>({
    resolver: zodResolver(chatMessageSchema),
    mode: 'onChange',
  })

  const messageValue = watch('message', '')
  const characterCount = messageValue.length

  const onSubmit = async (data: ChatMessageInput) => {
    await onSend(data.message)
    reset()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="border-t border-secondary-200/60 bg-white px-4 py-4">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-col gap-3">
          <div className="relative">
            <Textarea
              {...register('message')}
              placeholder="Escribe tu pregunta legal aquí..."
              className="min-h-[80px] resize-none rounded-2xl border-secondary-200 pr-24 focus:border-primary-500 focus:ring-primary-500/20"
              disabled={disabled || isLoading}
              aria-label="Mensaje de chat"
            />
            <span className="absolute bottom-3 right-3 text-xs text-secondary-400">
              {characterCount}/5000
            </span>
          </div>
          {errors.message && (
            <p className="text-sm text-danger-500" role="alert">
              {errors.message.message}
            </p>
          )}
          <div className="flex justify-end">
            <Button
              type="submit"
              isLoading={isLoading}
              disabled={disabled || isLoading || !messageValue.trim()}
            >
              Enviar
            </Button>
          </div>
        </div>
      </div>
    </form>
  )
}
