import { z } from 'zod'

export const chatMessageSchema = z.object({
  message: z
    .string()
    .min(1, 'El mensaje no puede estar vacío')
    .max(5000, 'El mensaje no puede exceder 5000 caracteres'),
})

export type ChatMessageInput = z.infer<typeof chatMessageSchema>
