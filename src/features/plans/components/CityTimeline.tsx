import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clock3,
} from 'lucide-react'

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  CityTimelineEmptyState,
} from '../../location/components/CityTimelineEmptyState'

import {
  useCityTimeline,
} from '../hooks/useCityTimeline'

import type {
  TimelinePlan,
} from '../plan.types'

import {
  TimelinePlanCard,
} from './TimelinePlanCard'

export type TimelineFilter =
  | 'All'
  | 'Today'
  | 'Tonight'
  | 'This Weekend'
  | 'Sports'
  | 'Outdoors'
  | 'Food & Drinks'
  | 'Music'
  | 'Games'

type Props = {
  city: string
  state: string
  filter?: TimelineFilter
}

function sameLocalDay(
  left: Date,
  right: Date,
) {
  return (
    left.getFullYear()
      === right.getFullYear()
    &&
    left.getMonth()
      === right.getMonth()
    &&
    left.getDate()
      === right.getDate()
  )
}

function tomorrowDate() {
  const value =
    new Date()

  value.setDate(
    value.getDate()
      + 1,
  )

  return value
}

function weekendRange() {
  const now =
    new Date()

  const start =
    new Date(now)

  start.setHours(
    0,
    0,
    0,
    0,
  )

  const day =
    start.getDay()

  if (day === 0) {
    start.setDate(
      start.getDate() - 1,
    )
  } else if (day !== 6) {
    start.setDate(
      start.getDate()
        + (6 - day),
    )
  }

  const end =
    new Date(start)

  end.setDate(
    end.getDate() + 2,
  )

  return {
    start,
    end,
  }
}

function categoryIdForFilter(
  filter: TimelineFilter,
): number | null {
  switch (filter) {
    case 'Sports':
      return 1

    case 'Outdoors':
      return 2

    case 'Food & Drinks':
      return 3

    case 'Music':
      return 4

    case 'Games':
      return 5

    default:
      return null
  }
}

function planMatchesFilter(
  plan: TimelinePlan,
  filter: TimelineFilter,
) {
  if (filter === 'All') {
    return true
  }

  const starts =
    new Date(
      plan.starts_at,
    )

  const now =
    new Date()

  if (filter === 'Today') {
    return sameLocalDay(
      starts,
      now,
    )
  }

  if (filter === 'Tonight') {
    return (
      sameLocalDay(
        starts,
        now,
      )
      && starts.getHours() >= 17
    )
  }

  if (
    filter
    === 'This Weekend'
  ) {
    const {
      start,
      end,
    } = weekendRange()

    return (
      starts >= start
      && starts < end
    )
  }

  const categoryId =
    categoryIdForFilter(
      filter,
    )

  if (
    categoryId !== null
  ) {
    return (
      plan.category_id
      === categoryId
    )
  }

  return true
}

function splitPlans(
  plans:
    TimelinePlan[],
) {
  const now =
    new Date()

  const tomorrow =
    tomorrowDate()

  const rightNow:
    TimelinePlan[] = []

  const laterToday:
    TimelinePlan[] = []

  const tomorrowPlans:
    TimelinePlan[] = []

  const upcoming:
    TimelinePlan[] = []

  for (
    const plan
    of plans
  ) {
    const starts =
      new Date(
        plan.starts_at,
      )

    const difference =
      starts.getTime()
      - now.getTime()

    if (
      sameLocalDay(
        starts,
        now,
      )
    ) {
      if (
        difference
        <= 90
          * 60
          * 1000
      ) {
        rightNow.push(
          plan,
        )
      } else {
        laterToday.push(
          plan,
        )
      }

      continue
    }

    if (
      sameLocalDay(
        starts,
        tomorrow,
      )
    ) {
      tomorrowPlans.push(
        plan,
      )

      continue
    }

    upcoming.push(
      plan,
    )
  }

  return {
    rightNow,
    laterToday,
    tomorrowPlans,
    upcoming,
  }
}

function TimelineSection({
  title,
  subtitle,
  plans,
}: {
  title: string
  subtitle: string
  plans: TimelinePlan[]
}) {
  const railRef =
    useRef<HTMLDivElement | null>(
      null,
    )

  const [
    canScrollLeft,
    setCanScrollLeft,
  ] = useState(false)

  const [
    canScrollRight,
    setCanScrollRight,
  ] = useState(false)

  const updateRailState =
    useCallback(() => {
      const rail =
        railRef.current

      if (!rail) {
        return
      }

      const maxScroll =
        rail.scrollWidth
        - rail.clientWidth

      setCanScrollLeft(
        rail.scrollLeft > 4,
      )

      setCanScrollRight(
        maxScroll > 4
        && rail.scrollLeft
          < maxScroll - 4,
      )
    }, [])

  useEffect(() => {
    const rail =
      railRef.current

    if (!rail) {
      return
    }

    updateRailState()

    const handleResize = () => {
      updateRailState()
    }

    rail.addEventListener(
      'scroll',
      updateRailState,
      {
        passive: true,
      },
    )

    window.addEventListener(
      'resize',
      handleResize,
    )

    return () => {
      rail.removeEventListener(
        'scroll',
        updateRailState,
      )

      window.removeEventListener(
        'resize',
        handleResize,
      )
    }
  }, [
    plans.length,
    updateRailState,
  ])

  const scrollRail = (
    direction: -1 | 1,
  ) => {
    const rail =
      railRef.current

    if (!rail) {
      return
    }

    const card =
      rail.querySelector<HTMLElement>(
        '.production-plan-card',
      )

    const styles =
      window.getComputedStyle(
        rail,
      )

    const gap =
      Number.parseFloat(
        styles.columnGap
        || styles.gap
        || '14',
      ) || 14

    const cardWidth =
      card?.getBoundingClientRect()
        .width
      ?? Math.max(
        240,
        rail.clientWidth / 4,
      )

    rail.scrollBy({
      left:
        direction
        * (cardWidth + gap)
        * 2,
      behavior: 'smooth',
    })
  }

  if (
    plans.length === 0
  ) {
    return null
  }

  return (
    <section className="real-timeline-section">
      <div className="real-timeline-heading">
        <div>
          <Clock3 size={14} />

          <strong>
            {title}
          </strong>

          <span>
            {subtitle}
          </span>
        </div>

        <div className="timeline-heading-actions">
          <em>
            {plans.length}
            {' '}
            {plans.length === 1
              ? 'plan'
              : 'plans'}
          </em>

          <div
            className="timeline-rail-controls"
            aria-label={`${title} navigation`}
          >
            <button
              type="button"
              className="timeline-rail-arrow"
              aria-label={`Previous ${title.toLowerCase()} plans`}
              disabled={!canScrollLeft}
              onClick={() => {
                scrollRail(-1)
              }}
            >
              <ChevronLeft
                size={16}
                strokeWidth={2}
              />
            </button>

            <button
              type="button"
              className="timeline-rail-arrow"
              aria-label={`More ${title.toLowerCase()} plans`}
              disabled={!canScrollRight}
              onClick={() => {
                scrollRail(1)
              }}
            >
              <ChevronRight
                size={16}
                strokeWidth={2}
              />
            </button>
          </div>
        </div>
      </div>

      <div className="timeline-rail-frame">
        <div
          ref={railRef}
          className="real-timeline-grid"
        >
          {plans.map(
            (plan) => (
              <TimelinePlanCard
                key={plan.id}
                plan={plan}
              />
            ),
          )}
        </div>

        {canScrollRight && (
          <div
            className="timeline-rail-edge timeline-rail-edge-right"
            aria-hidden="true"
          />
        )}

        {canScrollLeft && (
          <div
            className="timeline-rail-edge timeline-rail-edge-left"
            aria-hidden="true"
          />
        )}
      </div>
    </section>
  )
}

export function CityTimeline({
  city,
  state,
  filter = 'All',
}: Props) {
  const {
    data,
    isLoading,
    error,
  } = useCityTimeline(
    city,
    state,
  )

  if (isLoading) {
    return (
      <section className="timeline-loading">
        <div className="timeline-loading-spinner" />

        <strong>
          Loading {city}
        </strong>

        <span>
          Finding local plans…
        </span>
      </section>
    )
  }

  if (error) {
    return (
      <section className="timeline-error">
        <AlertTriangle
          size={22}
        />

        <div>
          <strong>
            Could not load the
            {` ${city}`} timeline.
          </strong>

          <span>
            {error instanceof Error
              ? error.message
              : 'Unknown timeline error'}
          </span>
        </div>
      </section>
    )
  }

  const plans =
    data ?? []

  if (
    plans.length === 0
  ) {
    return (
      <CityTimelineEmptyState
        city={city}
        state={state}
      />
    )
  }

  const filteredPlans =
    plans.filter(
      (plan) =>
        planMatchesFilter(
          plan,
          filter,
        ),
    )

  if (
    filteredPlans.length === 0
  ) {
    return (
      <section className="timeline-filter-empty">
        <span>
          NO MATCHES
        </span>

        <strong>
          No {filter.toLowerCase()} plans yet.
        </strong>

        <p>
          Nothing matching this filter
          is currently posted in {city}.
        </p>
      </section>
    )
  }

  const {
    rightNow,
    laterToday,
    tomorrowPlans,
    upcoming,
  } = splitPlans(
    filteredPlans,
  )

  return (
    <div className="real-city-timeline">
      <TimelineSection
        title="RIGHT NOW"
        subtitle="Starting soon around you"
        plans={rightNow}
      />

      <TimelineSection
        title="LATER TODAY"
        subtitle="Plans you can still join"
        plans={laterToday}
      />

      <TimelineSection
        title="TOMORROW"
        subtitle="Plan ahead and make it happen"
        plans={tomorrowPlans}
      />

      <TimelineSection
        title="COMING UP"
        subtitle={`More happening in ${city}`}
        plans={upcoming}
      />
    </div>
  )
}
