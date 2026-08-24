import {
  useState,
  type FormEvent,
} from 'react'

import {
  ArrowRight,
  Eye,
  EyeOff,
} from 'lucide-react'

import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import { AuthLayout } from '../components/AuthLayout'
import { useAuth } from '../useAuth'

type LocationState = {
  from?: string
}

export function SignInPage() {
  const {
    user,
    loading,
    signIn,
  } = useAuth()

  const location =
    useLocation()

  const navigate =
    useNavigate()

  const state =
    location.state as
      | LocationState
      | null

  const [
    email,
    setEmail,
  ] = useState('')

  const [
    password,
    setPassword,
  ] = useState('')

  const [
    showPassword,
    setShowPassword,
  ] = useState(false)

  const [
    submitting,
    setSubmitting,
  ] = useState(false)

  const [
    errorMessage,
    setErrorMessage,
  ] = useState('')

  if (
    !loading &&
    user
  ) {
    return (
      <Navigate
        to="/account"
        replace
      />
    )
  }

  const handleSubmit =
    async (
      event: FormEvent<HTMLFormElement>,
    ) => {
      event.preventDefault()

      setErrorMessage('')

      if (
        !email.trim()
        ||
        !password
      ) {
        setErrorMessage(
          'Enter your email and password.',
        )

        return
      }

      setSubmitting(true)

      const {
        error,
      } = await signIn({
        email,
        password,
      })

      setSubmitting(false)

      if (error) {
        setErrorMessage(
          error.message,
        )

        return
      }

      navigate(
        state?.from
          ?? '/account',
        {
          replace: true,
        },
      )
    }

  return (
    <AuthLayout
      eyebrow="WELCOME BACK"
      title="Sign in to JOIN"
      subtitle="Your people, your plans, and what’s happening around you."
    >
      <form
        className="auth-form"
        onSubmit={handleSubmit}
      >
        <label>
          <span>Email</span>

          <input
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) =>
              setEmail(
                event.target.value,
              )
            }
          />
        </label>

        <label>
          <span>Password</span>

          <div className="auth-password-field">
            <input
              type={
                showPassword
                  ? 'text'
                  : 'password'
              }
              autoComplete="current-password"
              placeholder="Your password"
              value={password}
              onChange={(event) =>
                setPassword(
                  event.target.value,
                )
              }
            />

            <button
              type="button"
              className="auth-password-toggle"
              onClick={() =>
                setShowPassword(
                  (value) => !value,
                )
              }
              aria-label={
                showPassword
                  ? 'Hide password'
                  : 'Show password'
              }
            >
              {showPassword ? (
                <EyeOff size={17} />
              ) : (
                <Eye size={17} />
              )}
            </button>
          </div>
        </label>

        {errorMessage && (
          <div className="auth-message is-error">
            {errorMessage}
          </div>
        )}

        <button
          className="auth-submit"
          type="submit"
          disabled={submitting}
        >
          <span>
            {submitting
              ? 'Signing in…'
              : 'Sign In'}
          </span>

          {!submitting && (
            <ArrowRight size={17} />
          )}
        </button>
      </form>

      <div className="auth-switch">
        New to JOIN?

        <Link to="/signup">
          Create an account
        </Link>
      </div>
    </AuthLayout>
  )
}
