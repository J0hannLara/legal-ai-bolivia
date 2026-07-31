import type { RouteObject } from 'react-router-dom'

export const publicRoutes: RouteObject[] = [
  {
    index: true,
    lazy: async () => {
      const { LandingPage } = await import('@/pages/landing-page')
      return { Component: LandingPage }
    },
  },
]
