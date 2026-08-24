import type { Plan } from '../../data/mockData'
import { Check, Users } from 'lucide-react'
import { useState } from 'react'

type Props = {
  plan: Plan
}

export function PlanCard({ plan }: Props) {
  const [joined, setJoined] = useState(false)

  return (
    <article className="plan-card">
      <div className="plan-image-wrap">
        <img
          className="plan-image"
          src={plan.image}
          alt={plan.title}
          loading="lazy"
        />

        <div className="plan-image-shade" />

        <span
          className={`plan-badge ${
            plan.badge === 'LIVE' ? 'is-live' : 'is-time'
          }`}
        >
          {plan.badge}
        </span>

        <span className="plan-distance">
          {plan.distance}
        </span>
      </div>

      <div className="plan-body">
        <h3>{plan.title}</h3>

        <div className="plan-attendees">
          {plan.attendees}
        </div>

        <div className="plan-venue">
          {plan.venue}
        </div>

        <div className="plan-footer">
          <div className="avatar-cluster">
            <div className="avatar-stack">
              {plan.avatars.map((avatar) => (
                <img
                  key={avatar}
                  src={avatar}
                  alt=""
                />
              ))}
            </div>

            <span className="avatar-extra">
              <Users size={10} />
              +3
            </span>
          </div>

          <button
            type="button"
            className={`join-card-button ${
              joined
                ? 'is-joined'
                : `tone-${plan.ctaTone}`
            }`}
            onClick={() => setJoined((value) => !value)}
          >
            {joined ? (
              <>
                <Check size={11} />
                JOINED
              </>
            ) : (
              plan.cta
            )}
          </button>
        </div>
      </div>
    </article>
  )
}
