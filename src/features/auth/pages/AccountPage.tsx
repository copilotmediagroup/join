import {
  ExternalLink,
  LogOut,
  ShieldCheck,
} from 'lucide-react'

import {
  Link,
  useNavigate,
} from 'react-router-dom'

import { useAdminRole } from '../../../admin/auth/useAdminRole'
import { useAuth } from '../useAuth'

export function AccountPage() {
  const {
    user,
    signOut,
  } = useAuth()

  const {
    role,
    loading: roleLoading,
    isStaff,
    isSuperAdmin,
  } = useAdminRole()

  const navigate =
    useNavigate()

  const displayName =
    user?.user_metadata
      ?.display_name
      ?? 'JOIN Member'

  const handleSignOut =
    async () => {
      const {
        error,
      } = await signOut()

      if (error) {
        window.alert(
          error.message,
        )

        return
      }

      navigate(
        '/signin',
        {
          replace: true,
        },
      )
    }

  return (
    <div className="account-screen">
      <main className="account-card">
        <div className="account-status-icon">
          <ShieldCheck size={26} />
        </div>

        <div className="account-eyebrow">
          JOIN ACCOUNT
        </div>

        <h1>
          Welcome, {displayName}.
        </h1>

        <p className="account-intro">
          Your authenticated JOIN account is active.
        </p>

        <div className="account-details">
          <div>
            <span>Name</span>

            <strong>
              {displayName}
            </strong>
          </div>

          <div>
            <span>Email</span>

            <strong>
              {user?.email}
            </strong>
          </div>

          <div>
            <span>Account Role</span>

            <strong>
              {roleLoading
                ? 'Checking…'
                : role ?? 'user'}
            </strong>
          </div>

          <div>
            <span>User ID</span>

            <code>
              {user?.id}
            </code>
          </div>
        </div>

        {isStaff && (
          <div className="account-admin-access">
            <div>
              <span className="account-admin-label">
                {isSuperAdmin
                  ? 'SUPER ADMIN ACCESS'
                  : 'STAFF ACCESS'}
              </span>

              <strong>
                JOIN Admin Console
              </strong>

              <p>
                Manage users, plans, reports,
                analytics, subscriptions and
                platform operations.
              </p>
            </div>

            <Link
              className="account-admin-button"
              to="/admin"
            >
              Open Admin Console
              <ExternalLink size={15} />
            </Link>
          </div>
        )}

        <div className="account-actions">
          <Link
            className="account-home-button"
            to="/"
          >
            View JOIN
          </Link>

          <button
            type="button"
            className="account-signout-button"
            onClick={
              handleSignOut
            }
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </main>
    </div>
  )
}
