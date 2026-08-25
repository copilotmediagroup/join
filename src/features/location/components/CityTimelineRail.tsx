import {
  CalendarPlus,
  MapPin,
  Users,
} from 'lucide-react'

import {
  useNavigate,
} from 'react-router-dom'

import {
  useCityTimeline,
} from '../../plans/hooks/useCityTimeline'

import {
  CityPlanMap,
} from './CityPlanMap'

type Props = {
  city: string
  state: string
}

export function CityTimelineRail({
  city,
  state,
}: Props) {
  const navigate =
    useNavigate()

  const {
    data: plans = [],
  } =
    useCityTimeline(
      city,
      state,
    )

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
          Local member suggestions will
          appear as the community grows.
        </p>

        <div className="city-rail-placeholder">
          No local recommendations yet
        </div>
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
