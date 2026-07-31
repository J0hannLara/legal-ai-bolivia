import { createContext, useReducer, useCallback, type ReactNode } from 'react'
import type { User } from '@/features/auth/types'
import { setAccessToken, clearAuth, getAccessToken } from '@/services/api/token'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
}

type AuthAction =
  | { type: 'LOGIN'; payload: User; accessToken: string }
  | { type: 'LOGOUT' }
  | { type: 'SET_USER'; payload: User }

interface AuthContextValue extends AuthState {
  login: (user: User, accessToken: string) => void
  logout: () => void
  setUser: (user: User) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN':
      return { user: action.payload, isAuthenticated: true }
    case 'LOGOUT':
      return { user: null, isAuthenticated: false }
    case 'SET_USER':
      return { ...state, user: action.payload }
    default:
      return state
  }
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: getAccessToken() !== null,
}

export function AuthProvider({ children }: { children: ReactNode }): JSX.Element {
  const [state, dispatch] = useReducer(authReducer, initialState)

  const login = useCallback((user: User, accessToken: string): void => {
    setAccessToken(accessToken)
    dispatch({ type: 'LOGIN', payload: user, accessToken })
  }, [])

  const logout = useCallback((): void => {
    clearAuth()
    dispatch({ type: 'LOGOUT' })
  }, [])

  const setUser = useCallback((user: User): void => {
    dispatch({ type: 'SET_USER', payload: user })
  }, [])

  return (
    <AuthContext.Provider value={{ ...state, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  )
}
