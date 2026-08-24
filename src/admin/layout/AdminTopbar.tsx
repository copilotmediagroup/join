import {
  Bell,
  LogOut,
  Menu,
  Moon,
  Search,
} from 'lucide-react'

import {
  useNavigate,
} from 'react-router-dom'

import {
  useAuth,
} from '../../features/auth/useAuth'

export function AdminTopbar() {
  const {
    signOut,
  } = useAuth()

  const navigate =
    useNavigate()

  const handleSignOut =
    async () => {
      const {
        error,
      } = await signOut()

      if (error) {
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
    <header className="admin-topbar">
      <div className="admin-topbar-title">
        <button
          type="button"
          className="admin-topbar-icon"
        >
          <Menu size={19} />
        </button>

        <strong>
          Admin Dashboard
        </strong>
      </div>

      <button
        type="button"
        className="admin-global-search"
      >
        <Search size={16} />

        <span>
          Search users, plans, groups…
        </span>

        <kbd>
          ⌘ K
        </kbd>
      </button>

      <div className="admin-topbar-actions">
        <button
          type="button"
          className="admin-topbar-icon admin-bell"
        >
          <Bell size={18} />
          <span>7</span>
        </button>

        <button
          type="button"
          className="admin-topbar-icon"
        >
          <Moon size={18} />
        </button>

        <button
          type="button"
          className="admin-topbar-icon"
          onClick={handleSignOut}
          aria-label="Sign out"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  )
}
