import {
  Check,
  MapPin,
  Users,
} from 'lucide-react'

import {
  useState,
} from 'react'

import {
  useQueryClient,
} from '@tanstack/react-query'

import {
  useNavigate,
} from 'react-router-dom'

import {
  useAuth,
} from '../../auth/useAuth'

import {
  usePlanCardSocial,
} from '../hooks/usePlanCardSocial'

import {
  joinPlan,
  leavePlan,
} from '../services/planSocialService'

import type {
  PlanMemberAvatar,
  TimelinePlan,
} from '../plan.types'

type Props = {
  plan: TimelinePlan
}

function formatTime(
  value: string,
) {
  return new Date(
    value,
  ).toLocaleTimeString(
    undefined,
    {
      hour:
        'numeric',

      minute:
        '2-digit',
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
      .slice(0, 1)
      .toUpperCase()
  }

  return (
    parts[0]
      .slice(0, 1)
    +
    parts[
      parts.length - 1
    ]
      .slice(0, 1)
  ).toUpperCase()
}

function MemberAvatar({
  member,
}: {
  member:
    PlanMemberAvatar
}) {
  if (
    member.avatar_url
  ) {
    return (
      <img
        src={
          member.avatar_url
        }
        alt={
          member.display_name
        }
        title={
          member.display_name
        }
      />
    )
  }

  return (
    <span
      className="real-member-initial"
      title={
        member.display_name
      }
    >
      {initials(
        member.display_name,
      )}
    </span>
  )
}

export function TimelinePlanCard({
  plan,
}: Props) {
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

  const social =
    usePlanCardSocial(
      plan.id,
      user?.id,
    )

  const isCreator =
    Boolean(
      user
      && plan.creator_id
        === user.id,
    )

  const membership =
    social.data
      ?.currentMembership
    ?? null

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

  const members =
    social.data
      ?.members
    ?? []

  const visibleMembers =
    members.slice(
      0,
      4,
    )

  const extraMembers =
    Math.max(
      0,
      members.length
      - visibleMembers.length,
    )

  const priceCents =
    Number(
      plan.price_cents
      ?? 0,
    )

  const joinedText =
    plan.max_attendees
      ? `${plan.joined_count} / ${plan.max_attendees} joined`
      : `${plan.joined_count} joined`

  const secondaryState =
    priceCents > 0
      ? `$${(
          priceCents
          / 100
        ).toFixed(
          priceCents % 100
            === 0
            ? 0
            : 2,
        )}`
      : isFull
        ? 'Full'
        : 'Open'

  const refreshCard =
    async () => {
      await Promise.all([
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
      if (isCreator) {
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

      if (isRequested) {
        return
      }

      if (
        isFull
        && !isJoined
      ) {
        return
      }

      setChangingMembership(
        true,
      )

      try {
        if (isJoined) {
          const confirmed =
            window.confirm(
              `Leave "${plan.title}"?`,
            )

          if (!confirmed) {
            return
          }

          await leavePlan(
            plan.id,
            user.id,
          )
        } else {
          await joinPlan(
            plan.id,
            user.id,
            Boolean(
              plan.approval_required,
            ),
          )
        }

        await refreshCard()
      } catch (error) {
        window.alert(
          error instanceof Error
            ? error.message
            : 'JOIN could not update this plan.',
        )
      } finally {
        setChangingMembership(
          false,
        )
      }
    }

  let buttonLabel =
    'JOIN'

  if (isCreator) {
    buttonLabel =
      'HOST'
  } else if (
    changingMembership
  ) {
    buttonLabel =
      '…'
  } else if (
    isRequested
  ) {
    buttonLabel =
      'REQUESTED'
  } else if (
    isJoined
  ) {
    buttonLabel =
      'JOINED'
  } else if (
    isFull
  ) {
    buttonLabel =
      'FULL'
  } else if (
    plan.approval_required
  ) {
    buttonLabel =
      'REQUEST'
  }

  return (
    <article
      className="production-plan-card"
      role="button"
      tabIndex={0}
      onClick={() =>
        navigate(
          `/plans/${plan.id}`,
        )
      }
      onKeyDown={(event) => {
        if (
          event.key === 'Enter'
          || event.key === ' '
        ) {
          event.preventDefault()

          navigate(
            `/plans/${plan.id}`,
          )
        }
      }}
    >
      <div className="production-plan-image">
        {plan.cover_image_url ? (
          <img
            src={
              plan.cover_image_url
            }
            alt=""
          />
        ) : (
          <div className="production-plan-fallback">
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

        <span className="production-time-badge">
          {formatTime(
            plan.starts_at,
          )}
        </span>

        <span className="production-distance-badge">
          LOCAL
        </span>
      </div>

      <div className="production-plan-content">
        <h3>
          {plan.title}
          {' '}
          <span className="production-title-emoji">
            {categoryEmoji(
              plan.category_id,
            )}
          </span>
        </h3>

        <div className="production-joined-line">
          <span>
            {joinedText}
          </span>

          <i />

          <span>
            {secondaryState}
          </span>
        </div>

        <div className="production-venue">
          <MapPin
            size={11}
          />

          <span>
            {plan.venue_name
              || `${plan.city}, ${plan.state}`}
          </span>
        </div>

        <div className="production-card-footer">
          <div className="production-member-stack">
            {visibleMembers.length
              > 0 ? (
              <>
                {visibleMembers.map(
                  (
                    member,
                  ) => (
                    <button
                      key={
                        member.user_id
                      }
                      type="button"
                      className="production-member-profile-button"
                      aria-label={
                        `View ${member.display_name}'s profile`
                      }
                      title={
                        member.display_name
                      }
                      onClick={(event) => {
                        event.stopPropagation()

                        navigate(
                          `/users/${member.user_id}`,
                        )
                      }}
                    >
                      <MemberAvatar
                        member={
                          member
                        }
                      />
                    </button>
                  ),
                )}

                {extraMembers
                  > 0 && (
                  <em>
                    +{extraMembers}
                  </em>
                )}
              </>
            ) : (
              <span className="production-no-members">
                <Users
                  size={12}
                />
                Be first
              </span>
            )}
          </div>

          <button
            type="button"
            className={[
              'production-join-button',
              isCreator
                ? 'is-host'
                : '',
              isJoined
                ? 'is-joined'
                : '',
              isRequested
                ? 'is-requested'
                : '',
              isFull
                && !isJoined
                ? 'is-full'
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
            onClick={(event) => {
              event.stopPropagation()
              void handleMembership()
            }}
            title={
              isCreator
                ? 'You created this plan and are already included.'
                : isJoined
                  ? 'Click to leave this plan.'
                  : undefined
            }
          >
            {isJoined && (
              <Check
                size={11}
              />
            )}

            {buttonLabel}
          </button>
        </div>
      </div>
    </article>
  )
}
