import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  UserRound,
  Users,
} from 'lucide-react'

import {
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  useState,
} from 'react'

import {
  useNavigate,
  useParams,
} from 'react-router-dom'

import {
  getPublicProfile,
  getPublicProfilePlans,
} from '../services/publicProfileService'

import {
  useAuth,
} from '../../auth/useAuth'

import {
  useFollowState,
} from '../../social/hooks/useFollowState'

import {
  followUser,
  unfollowUser,
} from '../../social/services/followService'

import {
  createDirectConversation,
} from '../../messages/services/messageService'

import './publicProfile.css'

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

function formatPlanDate(
  value: string,
) {
  return new Date(
    value,
  ).toLocaleDateString(
    undefined,
    {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    },
  )
}

export function PublicProfilePage() {
  const {
    userId,
  } = useParams()

  const navigate =
    useNavigate()

  const {
    user,
  } = useAuth()

  const queryClient =
    useQueryClient()

  const [
    changingFollow,
    setChangingFollow,
  ] = useState(false)

  const [
    openingMessage,
    setOpeningMessage,
  ] = useState(false)

  const profileQuery =
    useQuery({
      queryKey: [
        'public-profile',
        userId,
      ],

      queryFn: () =>
        getPublicProfile(
          userId!,
        ),

      enabled:
        Boolean(userId),
    })

  const plansQuery =
    useQuery({
      queryKey: [
        'public-profile-plans',
        userId,
      ],

      queryFn: () =>
        getPublicProfilePlans(
          userId!,
        ),

      enabled:
        Boolean(userId),
    })

  const followQuery =
    useFollowState(
      user?.id,
      userId,
    )

  if (
    profileQuery.isLoading
  ) {
    return (
      <main className="public-profile-page">
        <div className="public-profile-state">
          Loading member…
        </div>
      </main>
    )
  }

  if (
    profileQuery.isError
    || !profileQuery.data
  ) {
    return (
      <main className="public-profile-page">
        <div className="public-profile-state">
          <UserRound
            size={30}
          />

          <strong>
            Member unavailable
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

  const profile =
    profileQuery.data

  const plans =
    plansQuery.data
    ?? []

  const displayName =
    profile.display_name
    || 'JOIN Member'

  const viewingSelf =
    Boolean(
      user
      && userId
      && user.id === userId,
    )

  const isFollowing =
    followQuery.data
      ?.isFollowing
    ?? false

  const followerCount =
    followQuery.data
      ?.followerCount
    ?? 0

  const followingCount =
    followQuery.data
      ?.followingCount
    ?? 0

  const handleFollow =
    async () => {
      if (
        !user
        || !userId
        || viewingSelf
      ) {
        return
      }

      setChangingFollow(
        true,
      )

      try {
        if (isFollowing) {
          await unfollowUser(
            user.id,
            userId,
          )
        } else {
          await followUser(
            user.id,
            userId,
          )
        }

        await queryClient
          .invalidateQueries({
            queryKey: [
              'follow-state',
              user.id,
              userId,
            ],
          })
      } finally {
        setChangingFollow(
          false,
        )
      }
    }

  const handleMessage =
    async () => {
      if (
        !user?.id
        || !userId
        || viewingSelf
        || openingMessage
      ) {
        return
      }

      setOpeningMessage(
        true,
      )

      try {
        const conversationId =
          await createDirectConversation(
            user.id,
            userId,
          )

        navigate(
          `/messages?conversation=${conversationId}`,
        )
      } finally {
        setOpeningMessage(
          false,
        )
      }
    }

  return (
    <main className="public-profile-page">
      <button
        type="button"
        className="public-profile-back"
        onClick={() =>
          navigate(-1)
        }
      >
        <ArrowLeft
          size={17}
        />

        Back
      </button>

      <section className="public-profile-shell">
        <header className="public-profile-hero">
          <div className="public-profile-avatar">
            {profile.avatar_url ? (
              <img
                src={
                  profile.avatar_url
                }
                alt=""
              />
            ) : (
              <span>
                {initials(
                  displayName,
                )}
              </span>
            )}
          </div>

          <div className="public-profile-identity">
            <span className="public-profile-eyebrow">
              JOIN MEMBER
            </span>

            <h1>
              {displayName}
            </h1>

            <p>
              Discover the plans
              this member is
              bringing to JOIN.
            </p>
          </div>

          <div className="public-profile-social">
            <div className="public-profile-social-stats">
              <div>
                <strong>
                  {followerCount}
                </strong>

                <span>
                  {followerCount === 1
                    ? 'follower'
                    : 'followers'}
                </span>
              </div>

              <div>
                <strong>
                  {followingCount}
                </strong>

                <span>
                  following
                </span>
              </div>

              <div>
                <strong>
                  {plans.length}
                </strong>

                <span>
                  {plans.length === 1
                    ? 'plan'
                    : 'plans'}
                </span>
              </div>
            </div>

            {!viewingSelf ? (
              <div className="public-profile-actions">
                <button
                  type="button"
                  className={[
                    'public-profile-follow',
                    isFollowing
                      ? 'is-following'
                      : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  disabled={
                    changingFollow
                    || followQuery.isLoading
                  }
                  onClick={() =>
                    void handleFollow()
                  }
                >
                  {changingFollow
                    ? '…'
                    : isFollowing
                      ? 'Following'
                      : 'Follow'}
                </button>

                {isFollowing ? (
                  <button
                    type="button"
                    className="public-profile-message"
                    disabled={
                      openingMessage
                    }
                    onClick={() =>
                      void handleMessage()
                    }
                  >
                    {openingMessage
                      ? 'Opening…'
                      : 'Message'}
                  </button>
                ) : null}
              </div>
            ) : (
              <span className="public-profile-self-label">
                Your public profile
              </span>
            )}
          </div>
        </header>

        <section className="public-profile-content">
          <div className="public-profile-section-heading">
            <div>
              <span>
                HOSTING
              </span>

              <h2>
                Plans by {displayName}
              </h2>
            </div>
          </div>

          {plansQuery.isLoading ? (
            <div className="public-profile-empty">
              Loading plans…
            </div>
          ) : plans.length > 0 ? (
            <div className="public-profile-plans">
              {plans.map(
                plan => (
                  <article
                    key={
                      plan.id
                    }
                    className="public-profile-plan"
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      navigate(
                        `/plans/${plan.id}`,
                      )
                    }
                    onKeyDown={(event) => {
                      if (
                        event.key
                          === 'Enter'
                        ||
                        event.key
                          === ' '
                      ) {
                        event.preventDefault()

                        navigate(
                          `/plans/${plan.id}`,
                        )
                      }
                    }}
                  >
                    <div className="public-profile-plan-image">
                      {plan.cover_image_url ? (
                        <img
                          src={
                            plan.cover_image_url
                          }
                          alt=""
                        />
                      ) : (
                        <div className="public-profile-plan-fallback">
                          JOIN
                        </div>
                      )}
                    </div>

                    <div className="public-profile-plan-body">
                      <span className="public-profile-plan-date">
                        <CalendarDays
                          size={13}
                        />

                        {formatPlanDate(
                          plan.starts_at,
                        )}
                      </span>

                      <h3>
                        {plan.title}
                      </h3>

                      <div className="public-profile-plan-meta">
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

                          {plan.joined_count} joined
                        </span>
                      </div>
                    </div>
                  </article>
                ),
              )}
            </div>
          ) : (
            <div className="public-profile-empty">
              No published plans yet.
            </div>
          )}
        </section>
      </section>
    </main>
  )
}
