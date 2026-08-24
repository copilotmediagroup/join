import {
  Activity,
  BarChart3,
  CalendarDays,
  CreditCard,
  Flag,
  Gauge,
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
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'

import {
  AdminDashboard,
} from './dashboard/AdminDashboard'

import {
  AdminSidebar,
} from './layout/AdminSidebar'

import {
  AdminTopbar,
} from './layout/AdminTopbar'

import {
  AdminFeaturePage,
} from './pages/AdminFeaturePage'

export function AdminApp() {
  return (
    <div className="admin-app">
      <AdminSidebar />

      <div className="admin-workspace">
        <AdminTopbar />

        <Routes>
          <Route
            index
            element={
              <AdminDashboard />
            }
          />

          <Route
            path="users"
            element={
              <AdminFeaturePage
                eyebrow="MANAGE"
                title="Users"
                description="Search, review, moderate, suspend, ban, restore, and manage JOIN member roles."
                icon={<Users size={26} />}
              />
            }
          />

          <Route
            path="plans"
            element={
              <AdminFeaturePage
                eyebrow="MANAGE"
                title="Plans"
                description="Review plan activity, feature plans, moderate listings, inspect attendance, and manage status."
                icon={<CalendarDays size={26} />}
              />
            }
          />

          <Route
            path="groups"
            element={
              <AdminFeaturePage
                eyebrow="MANAGE"
                title="Groups"
                description="Manage communities, membership issues, reported groups, and group visibility."
                icon={<UsersRound size={26} />}
              />
            }
          />

          <Route
            path="messages"
            element={
              <AdminFeaturePage
                eyebrow="MODERATION"
                title="Reported Messages"
                description="Administrative message access will be restricted to messages referenced by moderation reports."
                icon={<MessageCircle size={26} />}
              />
            }
          />

          <Route
            path="reports"
            element={
              <AdminFeaturePage
                eyebrow="MODERATION"
                title="Reports"
                description="Review user, plan, group, and message reports and record moderation outcomes."
                icon={<Flag size={26} />}
              />
            }
          />

          <Route
            path="payments"
            element={
              <AdminFeaturePage
                eyebrow="REVENUE"
                title="Payments"
                description="Review payment events, webhook outcomes, billing issues, refunds, and revenue activity."
                icon={<CreditCard size={26} />}
              />
            }
          />

          <Route
            path="subscriptions"
            element={
              <AdminFeaturePage
                eyebrow="JOIN+"
                title="Subscriptions"
                description="Manage JOIN+ subscription status, upgrades, cancellations, and account billing state."
                icon={<Gauge size={26} />}
              />
            }
          />

          <Route
            path="analytics"
            element={
              <AdminFeaturePage
                eyebrow="ANALYTICS"
                title="Platform Analytics"
                description="Track growth, plan creation, activity, conversions, geography, and marketplace health."
                icon={<BarChart3 size={26} />}
              />
            }
          />

          <Route
            path="retention"
            element={
              <AdminFeaturePage
                eyebrow="ANALYTICS"
                title="Retention"
                description="Understand returning members, cohorts, churn, repeat plan participation, and organizer retention."
                icon={<Activity size={26} />}
              />
            }
          />

          <Route
            path="engagement"
            element={
              <AdminFeaturePage
                eyebrow="ANALYTICS"
                title="Engagement"
                description="Measure joining behavior, saves, connections, messages, plan views, and activity depth."
                icon={<SlidersHorizontal size={26} />}
              />
            }
          />

          <Route
            path="settings"
            element={
              <AdminFeaturePage
                eyebrow="SYSTEM"
                title="Platform Settings"
                description="Configure platform-level options, policy settings, discovery behavior, and system defaults."
                icon={<Settings size={26} />}
              />
            }
          />

          <Route
            path="moderation"
            element={
              <AdminFeaturePage
                eyebrow="SYSTEM"
                title="Moderation Center"
                description="Centralize enforcement actions, suspended users, banned accounts, and moderation history."
                icon={<Shield size={26} />}
              />
            }
          />

          <Route
            path="integrations"
            element={
              <AdminFeaturePage
                eyebrow="SYSTEM"
                title="Integrations"
                description="Manage payment, email, maps, analytics, and other production service integrations."
                icon={<Puzzle size={26} />}
              />
            }
          />

          <Route
            path="audit"
            element={
              <AdminFeaturePage
                eyebrow="SYSTEM"
                title="Audit Logs"
                description="Review permanent administrative action history across users, plans, reports, and system settings."
                icon={<ScrollText size={26} />}
              />
            }
          />

          <Route
            path="*"
            element={
              <Navigate
                to="/admin"
                replace
              />
            }
          />
        </Routes>
      </div>
    </div>
  )
}
