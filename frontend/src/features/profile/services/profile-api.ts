import apiClient from '@/services/api/client'
import type { ProfileResponse } from '../types'

export const profileApi = {
  get: async (): Promise<ProfileResponse> => {
    const response = await apiClient.get<ProfileResponse>('/profile')
    return response.data
  },
}
