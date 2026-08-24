import {
  useEffect,
  useState,
  type FormEvent,
} from 'react'
import {
  ArrowRight,
  Camera,
  Check,
  Eye,
  EyeOff,
  MapPin,
  Search,
} from 'lucide-react'
import {
  Link,
  Navigate,
  useNavigate,
} from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout'
import { useAuth } from '../useAuth'
import {
  uploadProfileAvatar,
  validateAvatarFile,
} from '../../profile/services/profileAvatarService'
import {
  searchCities,
} from '../../location/services/cityRegistry'
import type {
  CityOption,
} from '../../location/types/location.types'

export function SignUpPage() {
  const {
    user,
    loading,
    signUp,
  } = useAuth()

  const navigate =
    useNavigate()

  const [
    displayName,
    setDisplayName,
  ] = useState('')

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
    avatarFile,
    setAvatarFile,
  ] =
    useState<File | null>(
      null,
    )

  const [
    avatarPreview,
    setAvatarPreview,
  ] =
    useState<string | null>(
      null,
    )

  const [
    cityQuery,
    setCityQuery,
  ] = useState('')

  const [
    selectedCity,
    setSelectedCity,
  ] =
    useState<CityOption | null>(
      null,
    )

  const [
    cityResults,
    setCityResults,
  ] =
    useState<CityOption[]>([])

  const [
    searchingCities,
    setSearchingCities,
  ] = useState(false)

  const [
    submitting,
    setSubmitting,
  ] = useState(false)

  const [
    errorMessage,
    setErrorMessage,
  ] = useState('')

  const [
    successMessage,
    setSuccessMessage,
  ] = useState('')

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview(
        null,
      )
      return
    }

    const preview =
      URL.createObjectURL(
        avatarFile,
      )

    setAvatarPreview(
      preview,
    )

    return () => {
      URL.revokeObjectURL(
        preview,
      )
    }
  }, [
    avatarFile,
  ])

  useEffect(() => {
    let cancelled = false

    const query =
      cityQuery.trim()

    if (
      selectedCity
      || query.length < 1
    ) {
      setCityResults([])
      setSearchingCities(false)
      return
    }

    setSearchingCities(true)

    const timer =
      window.setTimeout(
        () => {
          void searchCities(
            query,
          )
            .then(
              (results) => {
                if (cancelled) {
                  return
                }

                setCityResults(
                  results,
                )
              },
            )
            .catch(() => {
              if (cancelled) {
                return
              }

              setCityResults([])
            })
            .finally(() => {
              if (!cancelled) {
                setSearchingCities(
                  false,
                )
              }
            })
        },
        100,
      )

    return () => {
      cancelled = true
      window.clearTimeout(
        timer,
      )
    }
  }, [
    cityQuery,
    selectedCity,
  ])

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

  const handleCityChange =
    (
      value: string,
    ) => {
      setCityQuery(value)
      setSelectedCity(null)
    }

  const chooseCity =
    (
      city: CityOption,
    ) => {
      setSelectedCity(city)
      setCityQuery(
        `${city.cityName}, ${city.stateAbbr}`,
      )
      setCityResults([])
    }

  const handleAvatarChange =
    (
      file:
        File | null,
    ) => {
      setErrorMessage('')

      if (!file) {
        setAvatarFile(null)
        return
      }

      const validationError =
        validateAvatarFile(
          file,
        )

      if (
        validationError
      ) {
        setErrorMessage(
          validationError,
        )
        return
      }

      setAvatarFile(file)
    }

  const handleSubmit =
    async (
      event:
        FormEvent<HTMLFormElement>,
    ) => {
      event.preventDefault()

      setErrorMessage('')
      setSuccessMessage('')

      const cleanedName =
        displayName.trim()

      const cleanedEmail =
        email.trim()

      if (
        cleanedName.length < 2
      ) {
        setErrorMessage(
          'Enter your name.',
        )
        return
      }

      if (
        !cleanedEmail.includes('@')
      ) {
        setErrorMessage(
          'Enter a valid email address.',
        )
        return
      }

      if (
        password.length < 8
      ) {
        setErrorMessage(
          'Password must be at least 8 characters.',
        )
        return
      }

      if (!selectedCity) {
        setErrorMessage(
          'Choose your home city from the list.',
        )
        return
      }

      setSubmitting(true)

      const {
        error,
        requiresEmailConfirmation,
        createdUser,
        createdSession,
      } = await signUp({
        displayName:
          cleanedName,
        email:
          cleanedEmail,
        password,
        city:
          selectedCity.cityName,
        state:
          selectedCity.stateAbbr,
        country:
          selectedCity.country,
      })

      if (error) {
        setSubmitting(false)

        setErrorMessage(
          error.message,
        )
        return
      }

      if (
        avatarFile
        && createdUser
        && createdSession
      ) {
        const {
          error:
            avatarError,
        } =
          await uploadProfileAvatar(
            createdUser.id,
            avatarFile,
          )

        if (avatarError) {
          setSubmitting(false)

          setErrorMessage(
            `Account created, but we could not upload your photo: ${avatarError.message}`,
          )
          return
        }
      }

      setSubmitting(false)

      if (
        requiresEmailConfirmation
      ) {
        setSuccessMessage(
          'Account created. Check your email to confirm your account, then sign in.',
        )
        return
      }

      navigate(
        '/account',
        {
          replace: true,
        },
      )
    }

  return (
    <AuthLayout
      eyebrow="JOIN YOUR CITY"
      title="Create your account"
      subtitle="Meet people, discover plans, and see what's happening where you live."
    >
      <form
        className="auth-form"
        onSubmit={
          handleSubmit
        }
      >
        <div className="auth-avatar-field">
          <span className="auth-avatar-label">
            Profile photo
            <small>
              Optional
            </small>
          </span>

          <div className="auth-avatar-row">
            <label className="auth-avatar-picker">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Profile preview"
                />
              ) : (
                <span className="auth-avatar-placeholder">
                  <Camera
                    size={22}
                  />
                </span>
              )}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) =>
                  handleAvatarChange(
                    event.target
                      .files?.[0]
                      ?? null,
                  )
                }
              />
            </label>

            <div className="auth-avatar-copy">
              <strong>
                {avatarFile
                  ? 'Photo selected'
                  : 'Add a profile photo'}
              </strong>

              <span>
                JPG, PNG or WEBP · Max 5 MB
              </span>

              {avatarFile && (
                <button
                  type="button"
                  onClick={() =>
                    setAvatarFile(
                      null,
                    )
                  }
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
        <label className="auth-field">
          <span>Name</span>

          <input
            type="text"
            autoComplete="name"
            placeholder="Your name"
            value={
              displayName
            }
            onChange={(
              event,
            ) =>
              setDisplayName(
                event.target
                  .value,
              )
            }
          />
        </label>

        <label className="auth-field">
          <span>Email</span>

          <input
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(
              event,
            ) =>
              setEmail(
                event.target
                  .value,
              )
            }
          />
        </label>

        <label className="auth-field">
          <span>Password</span>

          <div className="auth-password-field">
            <input
              type={
                showPassword
                  ? 'text'
                  : 'password'
              }
              autoComplete="new-password"
              placeholder="8+ characters"
              value={password}
              onChange={(
                event,
              ) =>
                setPassword(
                  event.target
                    .value,
                )
              }
            />

            <button
              type="button"
              className="auth-password-toggle"
              onClick={() =>
                setShowPassword(
                  (value) =>
                    !value,
                )
              }
              aria-label={
                showPassword
                  ? 'Hide password'
                  : 'Show password'
              }
            >
              {showPassword ? (
                <EyeOff
                  size={17}
                />
              ) : (
                <Eye
                  size={17}
                />
              )}
            </button>
          </div>
        </label>

        <div className="auth-field auth-city-field">
          <span>Home city</span>

          <div className="auth-city-input-wrap">
            <MapPin
              size={16}
              className="auth-city-icon"
            />

            <input
              type="text"
              autoComplete="off"
              placeholder="Search your city"
              value={
                cityQuery
              }
              onChange={(
                event,
              ) =>
                handleCityChange(
                  event.target
                    .value,
                )
              }
            />

            {selectedCity ? (
              <Check
                size={17}
                className="auth-city-check"
              />
            ) : (
              <Search
                size={16}
                className="auth-city-search-icon"
              />
            )}
          </div>

          {selectedCity && (
            <small className="auth-city-selected">
              Home feed set to{' '}
              <strong>
                {
                  selectedCity.cityName
                }
                ,{' '}
                {
                  selectedCity.stateAbbr
                }
              </strong>
            </small>
          )}

          {!selectedCity &&
            cityQuery.trim()
              .length > 0 && (
              <div className="auth-city-results">
                {searchingCities ? (
                  <div className="auth-city-status">
                    Finding cities…
                  </div>
                ) : cityResults
                    .length >
                  0 ? (
                  cityResults.map(
                    (
                      city,
                      index,
                    ) => (
                      <button
                        key={`${city.cityName}-${city.stateAbbr}-${index}`}
                        type="button"
                        className="auth-city-option"
                        onClick={() =>
                          chooseCity(
                            city,
                          )
                        }
                      >
                        <MapPin
                          size={15}
                        />

                        <span>
                          <strong>
                            {
                              city.cityName
                            }
                          </strong>

                          <small>
                            {
                              city.stateAbbr
                            }
                            {' · '}
                            {
                              city.country
                            }
                          </small>
                        </span>
                      </button>
                    ),
                  )
                ) : (
                  <div className="auth-city-status">
                    No matching cities found.
                  </div>
                )}
              </div>
            )}
        </div>

        {errorMessage && (
          <div className="auth-message is-error">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="auth-message is-success">
            {successMessage}
          </div>
        )}

        <button
          className="auth-submit"
          type="submit"
          disabled={
            submitting
          }
        >
          <span>
            {submitting
              ? 'Creating account…'
              : 'Create Account'}
          </span>

          {!submitting && (
            <ArrowRight
              size={17}
            />
          )}
        </button>
      </form>

      <div className="auth-switch">
        Already have an account?

        <Link to="/signin">
          Sign in
        </Link>
      </div>
    </AuthLayout>
  )
}
