import { Outlet } from 'react-router-dom'

export function AuthLayout(): JSX.Element {
  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-800">
            <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l3 9a5.002 5.002 0 01-6.001 0M18 7l-3 9m6-9l-3-1m3 1l3 9m-9-3l3 1" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-secondary-900">Legal AI Bolivia</h1>
          <p className="mt-2 text-sm text-secondary-500">
            Consulta jurídica inteligente
          </p>
        </div>
        <div className="rounded-2xl border border-secondary-200 bg-white p-8 shadow-card">
          <Outlet />
        </div>
      </div>
    </div>
  )
}

export default AuthLayout
