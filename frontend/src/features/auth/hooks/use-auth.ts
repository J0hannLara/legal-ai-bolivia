import { useAuthContext } from '@/store/use-auth-context'

export function useAuth() {
  return useAuthContext()
}
