export interface User {
  id: string
  email: string
  name: string
  role: 'admin' | 'lawyer' | 'client'
  createdAt: string
}

export interface AuthResponse {
  user: User
  accessToken: string
}
