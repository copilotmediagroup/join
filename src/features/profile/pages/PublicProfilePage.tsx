import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  UserRound,
  Users,
} from 'lucide-react'

import {
  useQuery,
} from '@tanstack/react-query'

import {
  useNavigate,
  useParams,
} from 'react-router-dom'

import {
  getPublicProfile,
  getPublicProfilePlans,
} from '../services/publicProfileService'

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

          <div className="public-profile-stat">
            <strong>
              {plans.length}
            </strong>

            <span>
              {plans.length === 1
                ? 'published plan'
                : 'published plans'}
            </span>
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
