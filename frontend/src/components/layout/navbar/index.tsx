import { Link, useNavigate } from 'react-router-dom'
import { useAuthContext } from '@/store/use-auth-context'
import { Avatar } from '@/components/base/avatar'

export function Navbar(): JSX.Element {
  const { user, isAuthenticated, logout } = useAuthContext()
  const navigate = useNavigate()

  const handleLogout = (): void => {
    logout()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-secondary-200/60 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-800">
            <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l3 9a5.002 5.002 0 01-6.001 0M18 7l-3 9m6-9l-3-1m3 1l3 9m-9-3l3 1" />
            </svg>
          </div>
          <span className="text-lg font-bold text-secondary-900">Legal AI Bolivia</span>
        </Link>

        <nav className="flex items-center gap-1" aria-label="Navegación principal">
          {isAuthenticated ? (
            <>
              <Link
                to="/chat"
                className="rounded-xl px-4 py-2 text-sm font-medium text-secondary-600 transition-colors duration-150 hover:bg-secondary-100 hover:text-secondary-900"
              >
                Chat
              </Link>
              <Link
                to="/history"
                className="rounded-xl px-4 py-2 text-sm font-medium text-secondary-600 transition-colors duration-150 hover:bg-secondary-100 hover:text-secondary-900"
              >
                Historial
              </Link>
              <Link
                to="/profile"
                className="ml-2 flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors duration-150 hover:bg-secondary-100"
              >
                <Avatar name={user?.name || 'U'} size="sm" />
                <span className="hidden text-sm font-medium text-secondary-700 sm:inline">
                  {user?.name}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                className="ml-1 rounded-xl px-3 py-2 text-sm font-medium text-secondary-500 transition-colors duration-150 hover:bg-secondary-100 hover:text-secondary-700"
              >
                Salir
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-medium text-secondary-600 transition-colors duration-150 hover:bg-secondary-100 hover:text-secondary-900"
              >
                Iniciar sesión
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-primary-800 px-4 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:bg-primary-700 active:bg-primary-900"
              >
                Registrarse
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}

export default Navbar
