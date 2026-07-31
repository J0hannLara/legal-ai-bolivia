import { redirect } from 'react-router-dom'
import { isAuthenticated } from '@/services/api/token'

export function requireAuth(): void {
  if (!isAuthenticated()) {
    throw redirect('/login')
  }
}

export function redirectIfAuthenticated(): void {
  if (isAuthenticated()) {
    throw redirect('/chat')
  }
}
