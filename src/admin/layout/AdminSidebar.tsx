import {
  Activity,
  BarChart3,
  CalendarDays,
  CreditCard,
  ExternalLink,
  Flag,
  Gauge,
  LayoutDashboard,
  MessageCircle,
  Puzzle,
  ScrollText,
  Settings,
  Shield,
  SlidersHorizontal,
  Users,
  UsersRound,
} from 'lucide-react'

import {
  NavLink,
} from 'react-router-dom'

import {
  useAdminRole,
} from '../auth/useAdminRole'

const manage = [
  ['/admin/users', 'Users', Users],
  ['/admin/plans', 'Plans', CalendarDays],
  ['/admin/groups', 'Groups', UsersRound],
  ['/admin/messages', 'Messages', MessageCircle],
  ['/admin/reports', 'Reports', Flag],
  ['/admin/payments', 'Payments', CreditCard],
  ['/admin/subscriptions', 'Subscriptions', Gauge],
]

const analytics = [
  ['/admin/analytics', 'Analytics', BarChart3],
  ['/admin/retention', 'Retention', Activity],
  ['/admin/engagement', 'Engagement', SlidersHorizontal],
]

const system = [
  ['/admin/settings', 'Settings', Settings],
  ['/admin/moderation', 'Moderation', Shield],
  ['/admin/integrations', 'Integrations', Puzzle],
  ['/admin/audit', 'Audit Logs', ScrollText],
]

export function AdminSidebar() {
  const {
    role,
  } = useAdminRole()

  const linkClass = ({
    isActive,
  }: {
    isActive: boolean
  }) =>
    `admin-nav-item ${
      isActive
        ? 'is-active'
        : ''
    }`

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-brand">
        <div className="admin-wordmark">
          J<span>O</span>IN
        </div>

        <div className="admin-badge">
          ADMIN
        </div>
      </div>

      <div className="admin-identity">
        <div className="admin-avatar">
          T
        </div>

        <div>
          <strong>
            Tony Admin
          </strong>

          <span>
            {role === 'super_admin'
              ? 'Super Admin'
              : role}
          </span>

          <em>
            <i />
            Online
          </em>
        </div>
      </div>

      <nav className="admin-nav">
        <NavLink
          className={linkClass}
          to="/admin"
          end
        >
          <LayoutDashboard size={17} />
          Overview
        </NavLink>

        <div className="admin-nav-heading">
          MANAGE
        </div>

        {manage.map(
          ([
            path,
            label,
            Icon,
          ]) => (
            <NavLink
              key={path as string}
              className={linkClass}
              to={path as string}
            >
              <Icon size={17} />
              {label as string}
            </NavLink>
          ),
        )}

        <div className="admin-nav-heading">
          ANALYTICS
        </div>

        {analytics.map(
          ([
            path,
            label,
            Icon,
          ]) => (
            <NavLink
              key={path as string}
              className={linkClass}
              to={path as string}
            >
              <Icon size={17} />
              {label as string}
            </NavLink>
          ),
        )}

        <div className="admin-nav-heading">
          SYSTEM
        </div>

        {system.map(
          ([
            path,
            label,
            Icon,
          ]) => (
            <NavLink
              key={path as string}
              className={linkClass}
              to={path as string}
            >
              <Icon size={17} />
              {label as string}
            </NavLink>
          ),
        )}
      </nav>

      <NavLink
        className="admin-view-site"
        to="/"
      >
        <span>
          View Site
        </span>

        <ExternalLink size={15} />
      </NavLink>
    </aside>
  )
}
