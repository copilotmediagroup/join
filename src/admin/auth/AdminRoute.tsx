import type {
  ReactNode,
} from 'react'

import {
  Navigate,
  useLocation,
} from 'react-router-dom'

import {
  ShieldAlert,
} from 'lucide-react'

import { useAuth } from '../../features/auth/useAuth'
import { useAdminRole } from './useAdminRole'

type Props = {
  children: ReactNode
}

export function AdminRoute({
  children,
}: Props) {
  const {
    user,
    loading: authLoading,
  } = useAuth()

  const {
    role,
    loading: roleLoading,
    error,
    isStaff,
  } = useAdminRole()

  const location =
    useLocation()

  if (
    authLoading
    || roleLoading
  ) {
    return (
      <div className="admin-gate-screen">
        <div className="admin-gate-loading">
          <div className="admin-gate-mark">
            J
          </div>

          <div>
            <strong>
              Verifying access
            </strong>

            <span>
              Securing JOIN Admin…
            </span>
          </div>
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

  if (
    error
    || !isStaff
  ) {
    return (
      <div className="admin-gate-screen">
        <div className="admin-denied-card">
          <div className="admin-denied-icon">
            <ShieldAlert size={27} />
          </div>

          <div className="admin-eyebrow">
            ACCESS RESTRICTED
          </div>

          <h1>
            Admin access required
          </h1>

          <p>
            This JOIN account does not have
            permission to access the
            administrative console.
          </p>

          <div className="admin-denied-role">
            Current role:
            <strong>
              {role ?? 'unknown'}
            </strong>
          </div>

          <a href="/">
            Return to JOIN
          </a>
        </div>
      </div>
    )
  }

  return children
}
