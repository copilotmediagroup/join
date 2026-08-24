import {
  ArrowLeft,
  CalendarDays,
  Edit3,
  MapPin,
  MoreHorizontal,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react'

import {
  useMemo,
  useState,
} from 'react'

import {
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  useNavigate,
} from 'react-router-dom'

import {
  useAuth,
} from '../../auth/useAuth'

import {
  cancelOwnedPlan,
  deleteOwnedPlan,
  getOwnedPlans,
} from '../services/planService'

import type {
  TimelinePlan,
} from '../plan.types'

import './myPlans.css'

type Filter =
  | 'upcoming'
  | 'past'
  | 'cancelled'
  | 'all'

function formatPlanDate(
  value: string,
) {
  return new Date(
    value,
  ).toLocaleString(
    undefined,
    {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    },
  )
}

function categoryEmoji(
  categoryId:
    number | null,
) {
  switch (
    categoryId
  ) {
    case 1:
      return '🏀'
    case 2:
      return '🌴'
    case 3:
      return '🍽️'
    case 4:
      return '🎵'
    case 5:
      return '🎲'
    case 6:
      return '☕'
    case 7:
      return '🎨'
    case 8:
      return '💪'
    case 9:
      return '🎬'
    case 10:
      return '📚'
    case 11:
      return '🐾'
    case 12:
      return '👨‍👩‍👧‍👦'
    case 13:
      return '💼'
    default:
      return '✨'
  }
}

export function MyPlansPage() {
  const {
    user,
  } = useAuth()

  const navigate =
    useNavigate()

  const queryClient =
    useQueryClient()

  const [
    filter,
    setFilter,
  ] =
    useState<Filter>(
      'upcoming',
    )

  const [
    busyId,
    setBusyId,
  ] =
    useState<string | null>(
      null,
    )

  const plansQuery =
    useQuery({
      queryKey: [
        'my-plans',
        user?.id,
      ],

      queryFn: () =>
        getOwnedPlans(
          user!.id,
        ),

      enabled:
        Boolean(user),
    })

  const filteredPlans =
    useMemo(
      () => {
        const plans =
          plansQuery.data
          ?? []

        const now =
          Date.now()

        return plans.filter(
          (
            plan:
              TimelinePlan,
          ) => {
            if (
              filter
              === 'all'
            ) {
              return true
            }

            if (
              filter
              === 'cancelled'
            ) {
              return (
                plan.status
                === 'cancelled'
              )
            }

            if (
              filter
              === 'past'
            ) {
              return (
                plan.status
                  !== 'cancelled'
                &&
                new Date(
                  plan.starts_at,
                ).getTime()
                  < now
              )
            }

            return (
              plan.status
                !== 'cancelled'
              &&
              new Date(
                plan.starts_at,
              ).getTime()
                >= now
            )
          },
        )
      },
      [
        plansQuery.data,
        filter,
      ],
    )

  const refresh =
    async () => {
      await Promise.all([
        queryClient
          .invalidateQueries({
            queryKey: [
              'my-plans',
            ],
          }),

        queryClient
          .invalidateQueries({
            queryKey: [
              'city-timeline',
            ],
          }),
      ])
    }

  const cancelPlan =
    async (
      plan:
        TimelinePlan,
    ) => {
      if (!user) {
        return
      }

      const confirmed =
        window.confirm(
          `Cancel "${plan.title}"?\n\nThe plan will remain in your history but will no longer appear as an active JOIN plan.`,
        )

      if (!confirmed) {
        return
      }

      setBusyId(
        plan.id,
      )

      try {
        await cancelOwnedPlan(
          plan.id,
          user.id,
        )

        await refresh()
      } catch (error) {
        window.alert(
          error instanceof Error
            ? error.message
            : 'Could not cancel the plan.',
        )
      } finally {
        setBusyId(null)
      }
    }

  const deletePlan =
    async (
      plan:
        TimelinePlan,
    ) => {
      if (!user) {
        return
      }

      const confirmed =
        window.confirm(
          `Permanently delete "${plan.title}"?\n\nThis cannot be undone.`,
        )

      if (!confirmed) {
        return
      }

      setBusyId(
        plan.id,
      )

      try {
        await deleteOwnedPlan(
          plan.id,
          user.id,
        )

        await refresh()
      } catch (error) {
        window.alert(
          error instanceof Error
            ? error.message
            : 'Could not delete the plan.',
        )
      } finally {
        setBusyId(null)
      }
    }

  return (
    <div className="my-plans-shell">
      <header className="my-plans-topbar">
        <button
          type="button"
          onClick={() =>
            navigate('/')
          }
        >
          <ArrowLeft
            size={16}
          />
          JOIN Home
        </button>

        <div className="my-plans-brand">
          J<span>O</span>IN
        </div>

        <button
          type="button"
          className="my-plans-create"
          onClick={() =>
            navigate(
              '/plans/new',
            )
          }
        >
          + Create Plan
        </button>
      </header>

      <main className="my-plans-main">
        <section className="my-plans-heading">
          <div>
            <div className="my-plans-eyebrow">
              ORGANIZER
            </div>

            <h1>
              My Plans
            </h1>

            <p>
              Manage the plans
              you're hosting on JOIN.
            </p>
          </div>

          <div className="hosting-count">
            <CalendarDays
              size={17}
            />

            <span>
              Hosting
            </span>

            <strong>
              {
                plansQuery.data
                  ?.filter(
                    (plan) =>
                      plan.status
                      !== 'cancelled',
                  )
                  .length
                ?? 0
              }
            </strong>
          </div>
        </section>

        <div className="my-plan-tabs">
          {(
            [
              [
                'upcoming',
                'Upcoming',
              ],
              [
                'past',
                'Past',
              ],
              [
                'cancelled',
                'Cancelled',
              ],
              [
                'all',
                'All',
              ],
            ] as const
          ).map(
            ([
              value,
              label,
            ]) => (
              <button
                type="button"
                key={value}
                className={
                  filter
                    === value
                    ? 'is-active'
                    : ''
                }
                onClick={() =>
                  setFilter(
                    value,
                  )
                }
              >
                {label}
              </button>
            ),
          )}
        </div>

        {plansQuery.isLoading && (
          <div className="my-plans-state">
            Loading your plans…
          </div>
        )}

        {plansQuery.error && (
          <div className="my-plans-state is-error">
            {plansQuery.error
              instanceof Error
              ? plansQuery.error.message
              : 'Could not load your plans.'}
          </div>
        )}

        {!plansQuery.isLoading
          &&
          !plansQuery.error
          &&
          filteredPlans.length
            === 0 && (
            <div className="my-plans-empty">
              <div>
                <CalendarDays
                  size={24}
                />
              </div>

              <h2>
                No plans here yet.
              </h2>

              <p>
                Create something
                people in your city
                can JOIN.
              </p>

              <button
                type="button"
                onClick={() =>
                  navigate(
                    '/plans/new',
                  )
                }
              >
                Create a Plan
              </button>
            </div>
          )}

        <div className="owned-plan-list">
          {filteredPlans.map(
            (plan) => (
              <article
                className="owned-plan-card"
                key={plan.id}
              >
                <div className="owned-plan-image">
                  {plan.cover_image_url ? (
                    <img
                      src={
                        plan.cover_image_url
                      }
                      alt=""
                    />
                  ) : (
                    <div>
                      <span>
                        {categoryEmoji(
                          plan.category_id,
                        )}
                      </span>

                      <small>
                        {plan.city}
                      </small>
                    </div>
                  )}
                </div>

                <div className="owned-plan-content">
                  <div className="owned-plan-title-row">
                    <div>
                      <span className="owner-badge">
                        HOSTING
                      </span>

                      <h2>
                        {plan.title}
                      </h2>
                    </div>

                    <button
                      type="button"
                      className="owned-more"
                      aria-label="More plan options"
                    >
                      <MoreHorizontal
                        size={17}
                      />
                    </button>
                  </div>

                  <div className="owned-plan-meta">
                    <span>
                      <CalendarDays
                        size={13}
                      />

                      {formatPlanDate(
                        plan.starts_at,
                      )}
                    </span>

                    <span>
                      <MapPin
                        size={13}
                      />

                      {plan.venue_name
                        || `${plan.city}, ${plan.state}`}
                    </span>

                    <span>
                      <Users
                        size={13}
                      />

                      {plan.joined_count}
                      {plan.max_attendees
                        ? ` / ${plan.max_attendees}`
                        : ''}
                      {' '}joined
                    </span>
                  </div>

                  <div className="owned-plan-bottom">
                    <span
                      className={`owned-status status-${plan.status}`}
                    >
                      {plan.status}
                    </span>

                    <div className="owned-actions">
                      <button
                        type="button"
                        className="owner-edit"
                        disabled={
                          busyId
                          === plan.id
                        }
                        onClick={() =>
                          navigate(
                            `/plans/${plan.id}/edit`,
                          )
                        }
                      >
                        <Edit3
                          size={14}
                        />
                        Edit
                      </button>

                      {plan.status
                        !== 'cancelled' && (
                        <button
                          type="button"
                          className="owner-cancel"
                          disabled={
                            busyId
                            === plan.id
                          }
                          onClick={() =>
                            void cancelPlan(
                              plan,
                            )
                          }
                        >
                          <XCircle
                            size={14}
                          />
                          Cancel
                        </button>
                      )}

                      <button
                        type="button"
                        className="owner-delete"
                        disabled={
                          busyId
                          === plan.id
                        }
                        onClick={() =>
                          void deletePlan(
                            plan,
                          )
                        }
                      >
                        <Trash2
                          size={14}
                        />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ),
          )}
        </div>
      </main>
    </div>
  )
}
