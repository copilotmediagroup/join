import type { ReactNode } from 'react'
import {
  ArrowLeft,
  Construction,
} from 'lucide-react'
import {
  Link,
} from 'react-router-dom'

type Props = {
  eyebrow: string
  title: string
  description: string
  icon?: ReactNode
  backTo?: string
  backLabel?: string
}

export function FeaturePage({
  eyebrow,
  title,
  description,
  icon,
  backTo = '/',
  backLabel = 'Back to JOIN',
}: Props) {
  return (
    <div className="feature-page-shell">
      <main className="feature-page-card">
        <div className="feature-page-icon">
          {icon ?? <Construction size={26} />}
        </div>

        <div className="feature-page-eyebrow">
          {eyebrow}
        </div>

        <h1>{title}</h1>

        <p>
          {description}
        </p>

        <div className="feature-page-status">
          <span />
          Navigation active
        </div>

        <Link
          className="feature-page-back"
          to={backTo}
        >
          <ArrowLeft size={15} />
          {backLabel}
        </Link>
      </main>
    </div>
  )
}
