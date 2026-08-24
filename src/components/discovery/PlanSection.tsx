import { ChevronRight } from 'lucide-react'
import type { Plan } from '../../data/mockData'
import { PlanCard } from './PlanCard'

type Props = {
  title: string
  subtitle: string
  plans: Plan[]
  live?: boolean
}

export function PlanSection({
  title,
  subtitle,
  plans,
  live = false,
}: Props) {
  return (
    <section className="plan-section">
      <div className="plan-section-heading">
        <div className="plan-section-title">
          {live && <span className="join-live-dot" />}

          <strong>{title}</strong>

          <span>{subtitle}</span>
        </div>

        {live && (
          <button
            type="button"
            className="section-link"
          >
            View all on map
          </button>
        )}
      </div>

      <div className="plan-rail-shell">
        <div className="plan-grid">
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
            />
          ))}
        </div>

        <button
          type="button"
          className="rail-next-button"
          aria-label={`See more ${title.toLowerCase()} plans`}
        >
          <ChevronRight size={19} />
        </button>
      </div>
    </section>
  )
}
