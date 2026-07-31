import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useAuthContext } from '@/store/use-auth-context'
import { authApi } from '../services/auth-api'

export function useRegister() {
  const navigate = useNavigate()
  const { login } = useAuthContext()

  return useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => {
      login(data.user, data.accessToken)
      navigate('/chat')
    },
  })
}
