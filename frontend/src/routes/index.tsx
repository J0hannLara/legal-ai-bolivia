import { createBrowserRouter } from 'react-router-dom'
import { AuthLayout } from '@/layouts/auth-layout'
import { MainLayout } from '@/layouts/main-layout'
import { requireAuth, redirectIfAuthenticated } from './guards'
import { publicRoutes } from './public'
import { protectedRoutes } from './protected'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: publicRoutes,
  },
  {
    element: <AuthLayout />,
    children: [
      {
        path: '/login',
        lazy: async () => {
          const { LoginPage } = await import('@/features/auth/pages/login-page')
          return { Component: LoginPage }
        },
        loader: redirectIfAuthenticated,
      },
      {
        path: '/register',
        lazy: async () => {
          const { RegisterPage } = await import('@/features/auth/pages/register-page')
          return { Component: RegisterPage }
        },
        loader: redirectIfAuthenticated,
      },
    ],
  },
  {
    element: <MainLayout />,
    /* loader: requireAuth, */
    children: protectedRoutes,
  },
])
