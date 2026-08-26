import {
  ArrowRight,
  Clock3,
  MapPin,
  Plus,
  Radio,
  Sparkles,
  Users,
} from 'lucide-react'

import {
  useQuery,
} from '@tanstack/react-query'

import {
  useNavigate,
} from 'react-router-dom'

import {
  useAuth,
} from '../../auth/useAuth'

import {
  useCityTimeline,
} from '../../plans/hooks/useCityTimeline'

import {
  getPeopleNearby,
} from '../services/nearbyPeopleService'

type Props = {
  city: string
  state: string
}

function initials(
  name: string,
) {
  const parts =
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)

  if (parts.length === 0) {
    return 'J'
  }

  if (parts.length === 1) {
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

function formatStartTime(
  value: string,
) {
  return new Date(
    value,
  ).toLocaleTimeString(
    undefined,
    {
      hour: 'numeric',
      minute: '2-digit',
    },
  )
}

function formatRelativeStart(
  value: string,
) {
  const start =
    new Date(
      value,
    ).getTime()

  const diff =
    start - Date.now()

  if (diff <= 0) {
    return 'Starting now'
  }

  const minutes =
    Math.round(
      diff
      / 60_000,
    )

  if (minutes < 60) {
    return `Starts in ${minutes}m`
  }

  const hours =
    Math.floor(
      minutes / 60,
    )

  const remainder =
    minutes % 60

  if (remainder === 0) {
    return `Starts in ${hours}h`
  }

  return `Starts in ${hours}h ${remainder}m`
}

export function CityPulse({
  city,
  state,
}: Props) {
  const {
    user,
  } = useAuth()

  const navigate =
    useNavigate()

  const {
    data: plans = [],
  } =
    useCityTimeline(
      city,
      state,
    )

  const nearbyQuery =
    useQuery({
      queryKey: [
        'city-pulse-people',
        user?.id,
        city,
        state,
      ],

      queryFn: () =>
        getPeopleNearby(
          user!.id,
          city,
          state,
        ),

      enabled:
        Boolean(
          user?.id
          && city
          && state,
        ),

      staleTime:
        30_000,
    })

  const nearbyPeople =
    nearbyQuery.data
    ?? []

  const displayName =
    typeof user?.user_metadata
      ?.display_name === 'string'
      && user.user_metadata
        .display_name.trim()
      ? user.user_metadata
        .display_name.trim()
      : 'You'

  const avatarUrl =
    typeof user?.user_metadata
      ?.avatar_url === 'string'
      && user.user_metadata
        .avatar_url.trim()
      ? user.user_metadata
        .avatar_url.trim()
      : null

  const upcomingPlans =
    plans
      .filter(
        plan =>
          new Date(
            plan.starts_at,
          ).getTime()
          >= Date.now(),
      )
      .sort(
        (
          left,
          right,
        ) =>
          new Date(
            left.starts_at,
          ).getTime()
          -
          new Date(
            right.starts_at,
          ).getTime(),
      )

  const sixHours =
    6
    * 60
    * 60
    * 1000

  const startingSoon =
    upcomingPlans.filter(
      plan =>
        new Date(
          plan.starts_at,
        ).getTime()
        <= Date.now()
          + sixHours,
    ).length

  const livePlan =
    upcomingPlans[0]
    ?? plans[0]
    ?? null

  const visiblePeople =
    nearbyPeople.slice(
      0,
      5,
    )

  const joinedLabel =
    livePlan
      ? livePlan.max_attendees
        ? `${livePlan.joined_count} / ${livePlan.max_attendees} joined`
        : `${livePlan.joined_count} joined`
      : ''

  return (
    <section className="city-pulse city-pulse-live">
      <div className="city-pulse-copy">
        <span className="city-pulse-eyebrow">
          <span className="city-pulse-live-dot" />

          <Sparkles size={13} />

          {city.toUpperCase()} PULSE
        </span>

        <strong>
          {city} is moving.
        </strong>

        <p>
          See who&apos;s around and what&apos;s
          starting near you right now.
        </p>

        <div className="city-pulse-stats">
          <span>
            <b>
              {nearbyPeople.length}
            </b>
            {' '}
            people nearby
          </span>

          <i />

          <span>
            <b>
              {plans.length}
            </b>
            {' '}
            active plans
          </span>

          <i />

          <span>
            <b>
              {startingSoon}
            </b>
            {' '}
            starting soon
          </span>
        </div>
      </div>

      <div className="city-pulse-stories">
        <div className="city-pulse-story-heading">
          <span>
            ACTIVE AROUND YOU
          </span>

          <button
            type="button"
            onClick={() =>
              navigate('/explore')
            }
          >
            See all
            <ArrowRight size={11} />
          </button>
        </div>

        <div className="city-pulse-people">
          <button
            type="button"
            className="city-pulse-person city-pulse-me"
            onClick={() =>
              navigate(
                '/plans/new',
              )
            }
          >
            <span className="city-pulse-avatar-shell">
              <span className="city-pulse-avatar">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt=""
                  />
                ) : (
                  initials(
                    displayName,
                  )
                )}
              </span>

              <span className="city-pulse-add">
                <Plus size={13} />
              </span>
            </span>

            <strong>
              You
            </strong>

            <small>
              Start a plan
            </small>
          </button>

          {visiblePeople.map(
            (
              person,
              index,
            ) => {
              const name =
                person.display_name
                  ?.trim()
                || 'JOIN member'

              return (
                <button
                  key={person.id}
                  type="button"
                  className={[
                    'city-pulse-person',
                    index < 3
                      ? 'is-active'
                      : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() =>
                    navigate(
                      `/users/${person.id}`,
                    )
                  }
                >
                  <span className="city-pulse-avatar-shell">
                    <span className="city-pulse-avatar">
                      {person.avatar_url ? (
                        <img
                          src={
                            person.avatar_url
                          }
                          alt=""
                        />
                      ) : (
                        initials(
                          name,
                        )
                      )}
                    </span>

                    {index < 3 ? (
                      <span
                        className="city-pulse-presence"
                        aria-label="Active locally"
                      />
                    ) : null}
                  </span>

                  <strong>
                    {name}
                  </strong>

                  <small>
                    {index < 3
                      ? 'Active locally'
                      : `In ${city}`}
                  </small>
                </button>
              )
            },
          )}
        </div>
      </div>

      <div className="city-pulse-now">
        <div className="city-pulse-now-heading">
          <span className="city-pulse-radio">
            <span />
          </span>

          <div>
            <small>
              LIVE IN {city.toUpperCase()}
            </small>

            <strong>
              {startingSoon > 0
                ? `${startingSoon} ${startingSoon === 1 ? 'plan' : 'plans'} starting soon`
                : 'What’s happening next'}
            </strong>
          </div>
        </div>

        {livePlan ? (
          <button
            type="button"
            className="city-pulse-plan"
            onClick={() =>
              navigate(
                `/plans/${livePlan.id}`,
              )
            }
          >
            <div className="city-pulse-plan-main">
              <strong>
                {livePlan.title}
              </strong>

              <span>
                {formatRelativeStart(
                  livePlan.starts_at,
                )}
              </span>
            </div>

            <div className="city-pulse-plan-meta">
              <span>
                <Clock3 size={11} />

                {formatStartTime(
                  livePlan.starts_at,
                )}
              </span>

              <span>
                <MapPin size={11} />

                {livePlan.venue_name
                  || city}
              </span>

              <span>
                <Users size={11} />

                {joinedLabel}
              </span>
            </div>

            <div className="city-pulse-plan-view">
              View Plan

              <ArrowRight size={12} />
            </div>
          </button>
        ) : (
          <button
            type="button"
            className="city-pulse-empty-live"
            onClick={() =>
              navigate('/plans/new')
            }
          >
            <Radio size={17} />

            <span>
              <strong>
                Nothing starting yet.
              </strong>

              <small>
                Be the first to start something.
              </small>
            </span>

            <ArrowRight size={13} />
          </button>
        )}
      </div>
    </section>
  )
}
