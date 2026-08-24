import type { ReactNode } from 'react'

import {
  Navigate,
  useLocation,
} from 'react-router-dom'

import { useAuth } from '../useAuth'

type Props = {
  children: ReactNode
}

export function ProtectedRoute({
  children,
}: Props) {
  const {
    user,
    loading,
  } = useAuth()

  const location = useLocation()

  if (loading) {
    return (
      <div className="auth-screen">
        <div className="auth-loading">
          <span className="auth-loading-mark">
            J
          </span>

          <span>
            Loading JOIN…
          </span>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <Navigate
        to="/signin"
        replace
        state={{
          from: location.pathname,
        }}
      />
    )
  }

  return children
}
