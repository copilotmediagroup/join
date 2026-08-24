import {
  CalendarPlus,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react'

import {
  useNavigate,
} from 'react-router-dom'

type Props = {
  city: string
  state: string
}

export function CityTimelineEmptyState({
  city,
  state,
}: Props) {
  const navigate =
    useNavigate()

  return (
    <section className="city-timeline-empty">
      <div className="city-timeline-empty-icon">
        <MapPin size={25} />
      </div>

      <div className="city-timeline-empty-copy">
        <span>
          {city.toUpperCase()} · {state}
        </span>

        <h2>
          Nothing happening here yet.
        </h2>

        <p>
          JOIN is local. Plans created in
          {` ${city}`} will appear in this
          timeline instead of activity from
          another city.
        </p>
      </div>

      <div className="city-timeline-empty-actions">
        <button
          type="button"
          className="city-primary-action"
          onClick={() =>
            navigate('/plans/new')
          }
        >
          <CalendarPlus size={16} />
          Create the first plan
        </button>

        <button
          type="button"
          className="city-secondary-action"
          onClick={() =>
            navigate('/explore')
          }
        >
          <Sparkles size={16} />
          Explore JOIN
        </button>
      </div>

      <div className="city-timeline-principles">
        <div>
          <MapPin size={16} />

          <span>
            Local plans
          </span>

          <small>
            Only {city} activity appears here.
          </small>
        </div>

        <div>
          <Users size={16} />

          <span>
            Local people
          </span>

          <small>
            Recommendations follow your city.
          </small>
        </div>

        <div>
          <Sparkles size={16} />

          <span>
            Local trends
          </span>

          <small>
            Trending is calculated per community.
          </small>
        </div>
      </div>
    </section>
  )
}
