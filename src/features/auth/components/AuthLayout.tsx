import type { ReactNode } from 'react'

import {
  Link,
} from 'react-router-dom'

type Props = {
  eyebrow: string
  title: string
  subtitle: string
  children: ReactNode
}

export function AuthLayout({
  eyebrow,
  title,
  subtitle,
  children,
}: Props) {
  return (
    <div className="auth-screen">
      <div className="auth-background">
        <div className="auth-glow auth-glow-one" />
        <div className="auth-glow auth-glow-two" />
      </div>

      <main className="auth-shell">
        <Link
          className="auth-brand"
          to="/"
        >
          <span className="auth-brand-j">
            J
          </span>

          <span className="auth-brand-o">
            <i />
          </span>

          <span>IN</span>
        </Link>

        <section className="auth-card">
          <div className="auth-eyebrow">
            {eyebrow}
          </div>

          <h1>{title}</h1>

          <p className="auth-subtitle">
            {subtitle}
          </p>

          {children}
        </section>

        <div className="auth-footer">
          Real people. Real plans.
          Real connections.
        </div>
      </main>
    </div>
  )
}
