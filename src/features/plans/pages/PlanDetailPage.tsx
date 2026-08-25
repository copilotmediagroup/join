import {
  ArrowLeft,
  CalendarDays,
  Check,
  MapPin,
  Users,
} from 'lucide-react'

import {
  useState,
} from 'react'

import {
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  useNavigate,
  useParams,
} from 'react-router-dom'

import {
  useAuth,
} from '../../auth/useAuth'

import {
  usePlanCardSocial,
} from '../hooks/usePlanCardSocial'

import {
  getPlanDetail,
} from '../services/planService'

import {
  joinPlan,
  leavePlan,
} from '../services/planSocialService'

import './planDetail.css'

function formatDateTime(
  value: string,
) {
  return new Date(
    value,
  ).toLocaleString(
    undefined,
    {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    },
  )
}

function initials(
  name: string,
) {
  const parts =
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)

  if (
    parts.length === 0
  ) {
    return 'J'
  }

  if (
    parts.length === 1
  ) {
    return parts[0]
      .slice(
        0,
        1,
      )
      .toUpperCase()
  }

  return (
    parts[0]
      .slice(
        0,
        1,
      )
    +
    parts[
      parts.length - 1
    ]
      .slice(
        0,
        1,
      )
  ).toUpperCase()
}

export function PlanDetailPage() {
  const {
    planId,
  } = useParams()

  const {
    user,
  } = useAuth()

  const navigate =
    useNavigate()

  const queryClient =
    useQueryClient()

  const [
    changingMembership,
    setChangingMembership,
  ] = useState(false)

  const planQuery =
    useQuery({
      queryKey: [
        'plan-detail',
        planId,
      ],

      queryFn: () =>
        getPlanDetail(
          planId!,
        ),

      enabled:
        Boolean(planId),
    })

  const social =
    usePlanCardSocial(
      planId ?? '',
      user?.id,
    )

  if (
    planQuery.isLoading
  ) {
    return (
      <main className="plan-detail-page">
        <div className="plan-detail-state">
          Loading plan…
        </div>
      </main>
    )
  }

  if (
    planQuery.isError
    || !planQuery.data
  ) {
    return (
      <main className="plan-detail-page">
        <div className="plan-detail-state">
          <strong>
            Plan unavailable
          </strong>

          <button
            type="button"
            onClick={() =>
              navigate(-1)
            }
          >
            Go back
          </button>
        </div>
      </main>
    )
  }

  const plan =
    planQuery.data

  const membership =
    social.data
      ?.currentMembership
    ?? null

  const members =
    social.data
      ?.members
    ?? []

  const isCreator =
    Boolean(
      user
      && plan.creator_id
        === user.id,
    )

  const isJoined =
    Boolean(
      !isCreator
      && membership?.role
        === 'member'
      && membership?.status
        === 'joined',
    )

  const isRequested =
    Boolean(
      !isCreator
      && membership?.role
        === 'member'
      && membership?.status
        === 'requested',
    )

  const isFull =
    Boolean(
      plan.max_attendees
      &&
      plan.joined_count
        >= plan.max_attendees,
    )

  const price =
    Number(
      plan.price_cents
      ?? 0,
    )

  const priceText =
    price > 0
      ? `$${(
          price
          / 100
        ).toFixed(
          price % 100 === 0
            ? 0
            : 2,
        )}`
      : 'Free'

  const joinedText =
    plan.max_attendees
      ? `${plan.joined_count} / ${plan.max_attendees} joined`
      : `${plan.joined_count} joined`

  let actionLabel =
    plan.approval_required
      ? 'REQUEST'
      : 'JOIN'

  if (isCreator) {
    actionLabel =
      'HOST'
  } else if (
    changingMembership
  ) {
    actionLabel =
      '…'
  } else if (
    isRequested
  ) {
    actionLabel =
      'REQUESTED'
  } else if (
    isJoined
  ) {
    actionLabel =
      'JOINED'
  } else if (
    isFull
  ) {
    actionLabel =
      'FULL'
  }

  const refreshPlan =
    async () => {
      await Promise.all([
        queryClient
          .invalidateQueries({
            queryKey: [
              'plan-detail',
              plan.id,
            ],
          }),

        queryClient
          .invalidateQueries({
            queryKey: [
              'plan-card-social',
              plan.id,
            ],
          }),

        queryClient
          .invalidateQueries({
            queryKey: [
              'city-timeline',
            ],
          }),

        queryClient
          .invalidateQueries({
            queryKey: [
              'my-plans',
            ],
          }),
      ])
    }

  const handleMembership =
    async () => {
      if (
        isCreator
        || isRequested
        || (
          isFull
          && !isJoined
        )
      ) {
        return
      }

      if (!user) {
        navigate(
          '/signin',
          {
            state: {
              from:
                window.location.pathname,
            },
          },
        )

        return
      }

      setChangingMembership(
        true,
      )

      try {
        if (isJoined) {
          await leavePlan(
            plan.id,
            user.id,
          )
        } else {
          await joinPlan(
            plan.id,
            user.id,
            plan.approval_required,
          )
        }

        await refreshPlan()
      } finally {
        setChangingMembership(
          false,
        )
      }
    }

  const host =
    members.find(
      member =>
        member.role
          === 'creator',
    )

  return (
    <main className="plan-detail-page">
      <button
        type="button"
        className="plan-detail-back"
        onClick={() =>
          navigate(-1)
        }
      >
        <ArrowLeft
          size={17}
        />
        Back
      </button>

      <article className="plan-detail-card">
        <div className="plan-detail-hero">
          {plan.cover_image_url ? (
            <img
              src={
                plan.cover_image_url
              }
              alt=""
            />
          ) : (
            <div className="plan-detail-hero-fallback">
              {plan.city}
            </div>
          )}

          <div className="plan-detail-hero-shade" />

          <div className="plan-detail-hero-copy">
            <span className="plan-detail-eyebrow">
              {plan.city}, {plan.state}
            </span>

            <h1>
              {plan.title}
            </h1>
          </div>
        </div>

        <div className="plan-detail-layout">
          <section className="plan-detail-main">
            <div className="plan-detail-facts">
              <div>
                <CalendarDays
                  size={18}
                />

                <span>
                  <small>
                    WHEN
                  </small>

                  <strong>
                    {formatDateTime(
                      plan.starts_at,
                    )}
                  </strong>
                </span>
              </div>

              <div>
                <MapPin
                  size={18}
                />

                <span>
                  <small>
                    WHERE
                  </small>

                  <strong>
                    {plan.venue_name
                      || `${plan.city}, ${plan.state}`}
                  </strong>

                  {plan.address_line_1 ? (
                    <em>
                      {plan.address_line_1}
                    </em>
                  ) : null}
                </span>
              </div>

              <div>
                <Users
                  size={18}
                />

                <span>
                  <small>
                    PEOPLE
                  </small>

                  <strong>
                    {joinedText}
                  </strong>
                </span>
              </div>
            </div>

            <section className="plan-detail-section">
              <span className="plan-detail-section-label">
                ABOUT THIS PLAN
              </span>

              <p>
                {plan.description
                  || 'The host has not added a description yet.'}
              </p>
            </section>

            <section className="plan-detail-section">
              <span className="plan-detail-section-label">
                WHO'S JOINING
              </span>

              {members.length > 0 ? (
                <div className="plan-detail-members">
                  {members.map(
                    member => (
                      <button
                        key={
                          member.user_id
                        }
                        type="button"
                        className="plan-detail-member"
                        onClick={() =>
                          navigate(
                            `/users/${member.user_id}`,
                          )
                        }
                      >
                        {member.avatar_url ? (
                          <img
                            src={
                              member.avatar_url
                            }
                            alt=""
                          />
                        ) : (
                          <span>
                            {initials(
                              member.display_name,
                            )}
                          </span>
                        )}

                        <div>
                          <strong>
                            {member.display_name}
                          </strong>

                          <small>
                            {member.role
                              === 'creator'
                              ? 'Host'
                              : 'Going'}
                          </small>
                        </div>
                      </button>
                    ),
                  )}
                </div>
              ) : (
                <p className="plan-detail-muted">
                  Be the first to join.
                </p>
              )}
            </section>
          </section>

          <aside className="plan-detail-side">
            <div className="plan-detail-price">
              <small>
                PRICE
              </small>

              <strong>
                {priceText}
              </strong>
            </div>

            <button
              type="button"
              className={[
                'plan-detail-action',
                isCreator
                  ? 'is-host'
                  : '',
                isJoined
                  ? 'is-joined'
                  : '',
              ]
                .filter(Boolean)
                .join(' ')}
              disabled={
                isCreator
                || changingMembership
                || isRequested
                || (
                  isFull
                  && !isJoined
                )
              }
              onClick={() =>
                void handleMembership()
              }
            >
              {isJoined ? (
                <Check
                  size={15}
                />
              ) : null}

              {actionLabel}
            </button>

            <div className="plan-detail-side-facts">
              <span>
                {plan.approval_required
                  ? 'Host approval required'
                  : 'Instant join'}
              </span>

              {plan.minimum_age ? (
                <span>
                  Ages {plan.minimum_age}+
                </span>
              ) : null}

              <span>
                {plan.allow_guests
                  ? 'Guests allowed'
                  : 'No guests'}
              </span>
            </div>

            {host ? (
              <button
                type="button"
                className="plan-detail-host"
                onClick={() =>
                  navigate(
                    `/users/${host.user_id}`,
                  )
                }
              >
                <small>
                  HOSTED BY
                </small>

                <strong>
                  {host.display_name}
                </strong>
              </button>
            ) : null}
          </aside>
        </div>
      </article>
    </main>
  )
}
