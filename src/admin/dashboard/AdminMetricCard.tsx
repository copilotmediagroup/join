import type {
  LucideIcon,
} from 'lucide-react'

type Props = {
  label: string
  value: string
  detail: string
  icon: LucideIcon
}

export function AdminMetricCard({
  label,
  value,
  detail,
  icon: Icon,
}: Props) {
  return (
    <article className="admin-metric-card">
      <div className="admin-metric-icon">
        <Icon size={19} />
      </div>

      <div>
        <span>
          {label}
        </span>

        <strong>
          {value}
        </strong>

        <small>
          {detail}
        </small>
      </div>
    </article>
  )
}
