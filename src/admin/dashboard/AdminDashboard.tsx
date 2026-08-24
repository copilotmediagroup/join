import {
  AlertTriangle,
  CalendarDays,
  CreditCard,
  Flag,
  Plus,
  ShieldBan,
  Sparkles,
  Trash2,
  Users,
  UsersRound,
} from 'lucide-react'

import {
  useQuery,
} from '@tanstack/react-query'

import {
  AdminMetricCard,
} from './AdminMetricCard'

import {
  UserGrowthChart,
} from './UserGrowthChart'

import {
  PlanStatusChart,
} from './PlanStatusChart'

import {
  getAdminOverview,
  getPlanStatusOverview,
  getRecentActivity,
  getRecentPlans,
  getUserGrowth,
} from './adminDashboard.service'

const formatDate =
  (
    value: string,
  ) =>
    new Date(
      value,
    ).toLocaleString(
      undefined,
      {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      },
    )

export function AdminDashboard() {
  const overview =
    useQuery({
      queryKey: [
        'admin',
        'overview',
      ],
      queryFn:
        getAdminOverview,
    })

  const growth =
    useQuery({
      queryKey: [
        'admin',
        'user-growth',
      ],
      queryFn:
        getUserGrowth,
    })

  const statuses =
    useQuery({
      queryKey: [
        'admin',
        'plan-status',
      ],
      queryFn:
        getPlanStatusOverview,
    })

  const activity =
    useQuery({
      queryKey: [
        'admin',
        'recent-activity',
      ],
      queryFn:
        getRecentActivity,
    })

  const plans =
    useQuery({
      queryKey: [
        'admin',
        'recent-plans',
      ],
      queryFn:
        getRecentPlans,
    })

  const hasError =
    overview.error
    || growth.error
    || statuses.error
    || activity.error
    || plans.error

  if (hasError) {
    const error =
      hasError instanceof Error
        ? hasError.message
        : 'Unable to load admin dashboard.'

    return (
      <div className="admin-load-error">
        <AlertTriangle size={22} />

        <div>
          <strong>
            Dashboard could not load
          </strong>

          <span>
            {error}
          </span>
        </div>
      </div>
    )
  }

  const stats =
    overview.data

  return (
    <div className="admin-dashboard">
      <section className="admin-page-heading">
        <h1>
          Overview
        </h1>

        <p>
          Monitor and manage your
          JOIN community.
        </p>
      </section>

      <div className="admin-metric-grid">
        <AdminMetricCard
          icon={Users}
          label="Total Users"
          value={
            Number(
              stats?.total_users
              ?? 0,
            ).toLocaleString()
          }
          detail={`+${Number(
            stats?.new_users_7d
            ?? 0,
          ).toLocaleString()} in last 7 days`}
        />

        <AdminMetricCard
          icon={CalendarDays}
          label="Active Plans"
          value={
            Number(
              stats?.active_plans
              ?? 0,
            ).toLocaleString()
          }
          detail="Published + live"
        />

        <AdminMetricCard
          icon={Plus}
          label="Plans Created"
          value={
            Number(
              stats?.plans_created_7d
              ?? 0,
            ).toLocaleString()
          }
          detail="Last 7 days"
        />

        <AdminMetricCard
          icon={CreditCard}
          label="JOIN+ Pro"
          value={
            Number(
              stats?.active_pro_subscriptions
              ?? 0,
            ).toLocaleString()
          }
          detail="Active subscriptions"
        />
      </div>

      <div className="admin-main-grid">
        <div className="admin-primary-column">
          <div className="admin-chart-grid">
            <section className="admin-panel">
              <div className="admin-panel-header">
                <strong>
                  User Growth
                </strong>

                <button type="button">
                  Last 30 Days
                </button>
              </div>

              <UserGrowthChart
                points={
                  growth.data ?? []
                }
              />
            </section>

            <section className="admin-panel">
              <div className="admin-panel-header">
                <strong>
                  Plans Overview
                </strong>
              </div>

              <PlanStatusChart
                points={
                  statuses.data ?? []
                }
              />
            </section>
          </div>

          <section className="admin-panel admin-plans-panel">
            <div className="admin-panel-header">
              <strong>
                Recent Plans
              </strong>

              <button type="button">
                View All Plans
              </button>
            </div>

            <div className="admin-plan-table">
              <div className="admin-plan-table-head">
                <span>PLAN</span>
                <span>CREATOR</span>
                <span>LOCATION</span>
                <span>ATTENDEES</span>
                <span>STATUS</span>
                <span>CREATED</span>
              </div>

              {(
                plans.data
                ?? []
              ).length === 0 ? (
                <div className="admin-table-empty">
                  No plans have been
                  created yet.
                </div>
              ) : (
                plans.data?.map(
                  (plan) => (
                    <div
                      className="admin-plan-row"
                      key={plan.plan_id}
                    >
                      <strong>
                        {plan.title}
                      </strong>

                      <span>
                        {plan.creator_name}
                      </span>

                      <span>
                        {[
                          plan.city,
                          plan.state,
                        ]
                          .filter(Boolean)
                          .join(', ')
                          || '—'}
                      </span>

                      <span>
                        {plan.joined_count}
                        {plan.max_attendees
                          ? ` / ${plan.max_attendees}`
                          : ''}
                      </span>

                      <em
                        className={`plan-status status-${plan.status}`}
                      >
                        {plan.status}
                      </em>

                      <span>
                        {formatDate(
                          plan.created_at,
                        )}
                      </span>
                    </div>
                  ),
                )
              )}
            </div>
          </section>
        </div>

        <aside className="admin-secondary-column">
          <section className="admin-panel">
            <div className="admin-panel-header">
              <strong>
                Recent Activity
              </strong>

              <button type="button">
                View All
              </button>
            </div>

            <div className="admin-activity-list">
              {(
                activity.data
                ?? []
              ).length === 0 ? (
                <div className="admin-table-empty">
                  Activity will appear here.
                </div>
              ) : (
                activity.data?.map(
                  (
                    item,
                    index,
                  ) => (
                    <div
                      className="admin-activity-row"
                      key={`${item.activity_type}-${item.entity_id}-${index}`}
                    >
                      <div className="activity-icon">
                        <UsersRound size={15} />
                      </div>

                      <div>
                        <strong>
                          {item.title}
                        </strong>

                        <span>
                          {item.detail
                            || 'JOIN activity'}
                        </span>
                      </div>

                      <time>
                        {formatDate(
                          item.created_at,
                        )}
                      </time>
                    </div>
                  ),
                )
              )}
            </div>
          </section>

          <section className="admin-panel">
            <div className="admin-panel-header">
              <strong>
                System Alerts
              </strong>

              <button type="button">
                View All
              </button>
            </div>

            <div className="admin-alert-list">
              <div className="admin-alert-row">
                <div className="alert-icon warning">
                  <Flag size={15} />
                </div>

                <div>
                  <strong>
                    Open reports
                  </strong>

                  <span>
                    {Number(
                      stats?.open_reports
                      ?? 0,
                    )} awaiting review
                  </span>
                </div>
              </div>

              <div className="admin-alert-row">
                <div className="alert-icon info">
                  <UsersRound size={15} />
                </div>

                <div>
                  <strong>
                    Support cases
                  </strong>

                  <span>
                    {Number(
                      stats?.open_support_cases
                      ?? 0,
                    )} open or pending
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="admin-panel">
            <div className="admin-panel-header">
              <strong>
                Quick Actions
              </strong>
            </div>

            <div className="admin-quick-grid">
              <button type="button">
                <Plus />
                <span>
                  Create Announcement
                </span>
              </button>

              <button type="button">
                <Sparkles />
                <span>
                  Feature Plan
                </span>
              </button>

              <button type="button">
                <ShieldBan />
                <span>
                  Ban User
                </span>
              </button>

              <button type="button">
                <CreditCard />
                <span>
                  Subscriptions
                </span>
              </button>

              <button type="button">
                <Trash2 />
                <span>
                  Moderation
                </span>
              </button>

              <button type="button">
                <Flag />
                <span>
                  Reports
                </span>
              </button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}
