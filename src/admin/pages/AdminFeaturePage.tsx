import type { ReactNode } from 'react'

type Props = {
  eyebrow: string
  title: string
  description: string
  icon: ReactNode
}

export function AdminFeaturePage({
  eyebrow,
  title,
  description,
  icon,
}: Props) {
  return (
    <div className="admin-feature-page">
      <div className="admin-feature-card">
        <div className="admin-feature-icon">
          {icon}
        </div>

        <div className="admin-feature-eyebrow">
          {eyebrow}
        </div>

        <h1>
          {title}
        </h1>

        <p>
          {description}
        </p>

        <div className="admin-feature-status">
          <i />
          Admin route active
        </div>
      </div>
    </div>
  )
}
