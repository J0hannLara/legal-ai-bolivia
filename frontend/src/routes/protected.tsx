import type { RouteObject } from 'react-router-dom'

export const protectedRoutes: RouteObject[] = [
  {
    path: '/chat',
    lazy: async () => {
      const { ChatPage } = await import('@/features/chat/pages/chat-page')
      return { Component: ChatPage }
    },
  },
  {
    path: '/chat/:conversationId',
    lazy: async () => {
      const { ChatPage } = await import('@/features/chat/pages/chat-page')
      return { Component: ChatPage }
    },
  },
  {
    path: '/history',
    lazy: async () => {
      const { HistoryPage } = await import('@/features/history/pages/history-page')
      return { Component: HistoryPage }
    },
  },
  {
    path: '/profile',
    lazy: async () => {
      const { ProfilePage } = await import('@/features/profile/pages/profile-page')
      return { Component: ProfilePage }
    },
  },
]
