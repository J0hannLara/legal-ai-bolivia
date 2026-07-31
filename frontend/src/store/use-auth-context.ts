import { useContext } from 'react'
import { AuthContext } from './auth-context'

interface AuthContextValue {
  user: import('@/features/auth/types').User | null
  isAuthenticated: boolean
  login: (user: import('@/features/auth/types').User, accessToken: string) => void
  logout: () => void
  setUser: (user: import('@/features/auth/types').User) => void
}

export function useAuthContext(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider')
  }
  return context
}
