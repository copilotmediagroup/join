import {
  ChevronLeft,
  ChevronRight,
  CalendarPlus,
  MapPin,
  Users,
} from 'lucide-react'

import {
  useEffect,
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
  useCityTimeline,
} from '../../plans/hooks/useCityTimeline'

import {
  connectNearbyPerson,
  disconnectNearbyPerson,
  getNearbyFollowingIds,
  getPeopleNearby,
} from '../services/nearbyPeopleService'

import {
  CityPlanMap,
} from './CityPlanMap'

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

export function CityTimelineRail({
  city,
  state,
}: Props) {
  const navigate =
    useNavigate()

  const queryClient =
    useQueryClient()

  const {
    user,
  } = useAuth()

  const [
    connectingPersonId,
    setConnectingPersonId,
  ] = useState<string | null>(
    null,
  )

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
        'people-nearby',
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

  const nearbyPersonIds =
    useMemo(
      () =>
        nearbyPeople.map(
          person =>
            person.id,
        ),
      [
        nearbyPeople,
      ],
    )

  const followingQuery =
    useQuery({
      queryKey: [
        'people-nearby-following',
        user?.id,
        nearbyPersonIds.join(','),
      ],

      queryFn: () =>
        getNearbyFollowingIds(
          user!.id,
          nearbyPersonIds,
        ),

      enabled:
        Boolean(
          user?.id
          &&
          nearbyPersonIds.length > 0,
        ),

      staleTime:
        15_000,
    })

  const followingIds =
    useMemo(
      () =>
        new Set(
          followingQuery.data
          ?? [],
        ),
      [
        followingQuery.data,
      ],
    )

  const handleConnection =
    async (
      personId: string,
    ) => {
      if (
        !user?.id
        || connectingPersonId
      ) {
        return
      }

      const connected =
        followingIds.has(
          personId,
        )

      setConnectingPersonId(
        personId,
      )

      try {
        if (connected) {
          await disconnectNearbyPerson(
            user.id,
            personId,
          )
        } else {
          await connectNearbyPerson(
            user.id,
            personId,
          )
        }

        await Promise.all([
          queryClient.invalidateQueries({
            queryKey: [
              'people-nearby-following',
            ],
          }),

          queryClient.invalidateQueries({
            queryKey: [
              'public-profile-follow',
            ],
          }),

          queryClient.invalidateQueries({
            queryKey: [
              'public-profile-social',
            ],
          }),
        ])
      } finally {
        setConnectingPersonId(
          null,
        )
      }
    }

  const PEOPLE_PER_PAGE =
    4

  const [
    peoplePage,
    setPeoplePage,
  ] = useState(0)

  const peoplePages =
    Math.max(
      1,
      Math.ceil(
        nearbyPeople.length
        / PEOPLE_PER_PAGE,
      ),
    )

  useEffect(
    () => {
      setPeoplePage(
        current =>
          Math.min(
            current,
            Math.max(
              peoplePages - 1,
              0,
            ),
          ),
      )
    },
    [
      peoplePages,
      city,
      state,
    ],
  )

  const visiblePeople =
    useMemo(
      () => {
        const start =
          peoplePage
          * PEOPLE_PER_PAGE

        return nearbyPeople.slice(
          start,
          start
            + PEOPLE_PER_PAGE,
        )
      },
      [
        nearbyPeople,
        peoplePage,
      ],
    )

  const hasPreviousPeople =
    peoplePage > 0

  const hasMorePeople =
    peoplePage
      < peoplePages - 1

  return (
    <>
      <section className="rail-card city-rail-card">
        <div className="rail-title">
          <MapPin size={13} />
          {city.toUpperCase()} TIMELINE
        </div>

        <p>
          Your JOIN community is now set
          to {city}, {state}.
        </p>

        <CityPlanMap
          city={city}
          state={state}
          plans={plans}
        />
      </section>

      <section className="rail-card city-rail-card">
        <div className="rail-title">
          <Users size={13} />
          PEOPLE NEARBY
        </div>

        <p>
          Members discovering what&apos;s
          happening in {city}.
        </p>

        {nearbyQuery.isLoading ? (
          <div className="city-rail-placeholder">
            Finding people nearby…
          </div>
        ) : nearbyQuery.isError ? (
          <div className="city-rail-placeholder">
            Could not load local members
          </div>
        ) : nearbyPeople.length > 0 ? (
          <div className="people-nearby-carousel">
            <div className="people-nearby-viewport">
              {hasPreviousPeople ? (
                <button
                  type="button"
                  className="people-carousel-arrow is-left"
                  aria-label="Previous nearby people"
                  onClick={() =>
                    setPeoplePage(
                      page =>
                        Math.max(
                          page - 1,
                          0,
                        ),
                    )
                  }
                >
                  <ChevronLeft
                    size={14}
                  />
                </button>
              ) : null}

              <div className="people-nearby-grid">
                {visiblePeople.map(
                  person => {
                    const name =
                      person.display_name
                      ?.trim()
                      || 'JOIN member'

                    const connected =
                      followingIds.has(
                        person.id,
                      )

                    const connecting =
                      connectingPersonId
                        === person.id

                    return (
                      <div
                        key={person.id}
                        className="people-nearby-tile"
                      >
                        <button
                          type="button"
                          className="people-nearby-profile-action"
                          onClick={() =>
                            navigate(
                              `/users/${person.id}`,
                            )
                          }
                        >
                          <span className="people-nearby-avatar">
                            {person.avatar_url ? (
                              <img
                                src={person.avatar_url}
                                alt=""
                              />
                            ) : (
                              initials(name)
                            )}
                          </span>

                          <strong>
                            {name}
                          </strong>

                          <small>
                            {city}, {state}
                          </small>
                        </button>

                        <button
                          type="button"
                          className={[
                            'people-nearby-connect',
                            connected
                              ? 'is-connected'
                              : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                          disabled={
                            connecting
                            ||
                            followingQuery
                              .isLoading
                          }
                          onClick={() =>
                            void handleConnection(
                              person.id,
                            )
                          }
                        >
                          {connecting
                            ? '…'
                            : connected
                              ? 'Connected'
                              : 'Connect'}
                        </button>
                      </div>
                    )
                  },
                )}
              </div>

              {hasMorePeople ? (
                <button
                  type="button"
                  className="people-carousel-arrow is-right"
                  aria-label="More nearby people"
                  onClick={() =>
                    setPeoplePage(
                      page =>
                        Math.min(
                          page + 1,
                          peoplePages - 1,
                        ),
                    )
                  }
                >
                  <ChevronRight
                    size={14}
                  />
                </button>
              ) : null}
            </div>

            {peoplePages > 1 ? (
              <div
                className="people-carousel-dots"
                aria-label="Nearby people pages"
              >
                {Array.from({
                  length:
                    peoplePages,
                }).map(
                  (
                    _,
                    index,
                  ) => (
                    <button
                      key={index}
                      type="button"
                      className={
                        index
                          === peoplePage
                          ? 'is-active'
                          : ''
                      }
                      aria-label={
                        `Show nearby people page ${index + 1}`
                      }
                      onClick={() =>
                        setPeoplePage(
                          index,
                        )
                      }
                    />
                  ),
                )}
              </div>
            ) : null}
          </div>
        ) : (
          <div className="city-rail-placeholder">
            No other members in {city} yet
          </div>
        )}
      </section>

      <section className="rail-card city-rail-card">
        <div className="rail-title">
          <CalendarPlus size={13} />
          START SOMETHING
        </div>

        <p>
          Be one of the first people to
          create activity in {city}.
        </p>

        <button
          type="button"
          className="city-rail-create"
          onClick={() =>
            navigate('/plans/new')
          }
        >
          Create a Plan
        </button>
      </section>
    </>
  )
}
