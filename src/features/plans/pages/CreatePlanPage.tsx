import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock3,
  DollarSign,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'

import {
  type FormEvent,
  useEffect,
  useMemo,
  useState,
} from 'react'

import {
  useNavigate,
} from 'react-router-dom'

import {
  useAuth,
} from '../../auth/useAuth'

import {
  useUserLocation,
} from '../../location/hooks/useUserLocation'
import {
  geocodePlanLocation,
} from '../../location/services/googleMapsService'

import {
  createPlan,
  getPlanCategories,
} from '../services/planService'
import {
  deletePlanImageByUrl,
  uploadPlanImage,
  validatePlanImage,
} from '../services/planImageService'

import type {
  PlanCategory,
} from '../plan.types'

import './createPlan.css'

function localDateValue() {
  const now =
    new Date()

  const local =
    new Date(
      now.getTime()
      - now.getTimezoneOffset()
        * 60000,
    )

  return local
    .toISOString()
    .slice(0, 10)
}

function localTimeValue() {
  const now =
    new Date()

  now.setHours(
    now.getHours() + 2,
  )

  return [
    String(
      now.getHours(),
    ).padStart(2, '0'),
    String(
      now.getMinutes(),
    ).padStart(2, '0'),
  ].join(':')
}

export function CreatePlanPage() {
  const navigate =
    useNavigate()

  const {
    user,
  } = useAuth()

  const {
    location,
  } = useUserLocation()

  const [
    categories,
    setCategories,
  ] = useState<
    PlanCategory[]
  >([])

  const [
    loadingCategories,
    setLoadingCategories,
  ] = useState(true)

  const [
    submitting,
    setSubmitting,
  ] = useState(false)

  const [
    errorMessage,
    setErrorMessage,
  ] = useState('')

  const [
    title,
    setTitle,
  ] = useState('')

  const [
    description,
    setDescription,
  ] = useState('')

  const [
    categoryId,
    setCategoryId,
  ] = useState<number | null>(
    null,
  )

  const [
    date,
    setDate,
  ] = useState(
    localDateValue(),
  )

  const [
    time,
    setTime,
  ] = useState(
    localTimeValue(),
  )

  const [
    venue,
    setVenue,
  ] = useState('')

  const [
    address,
    setAddress,
  ] = useState('')

  const [
    capacity,
    setCapacity,
  ] = useState('')

  const [
    price,
    setPrice,
  ] = useState('0')

  const [
    minimumAge,
    setMinimumAge,
  ] = useState('')

  const [
    allowGuests,
    setAllowGuests,
  ] = useState(true)

  const [
    approvalRequired,
    setApprovalRequired,
  ] = useState(false)

  const [
    commentsEnabled,
    setCommentsEnabled,
  ] = useState(true)

  const [
    publishedPlan,
    setPublishedPlan,
  ] = useState<{
    id: string
    title: string
  } | null>(null)

  const [coverFile, setCoverFile] =
    useState<File | null>(null)
  const [coverPreview, setCoverPreview] =
    useState<string | null>(null)

  const chooseCoverPhoto = (
    file: File | null,
  ) => {
    setErrorMessage('')

    if (!file) {
      setCoverFile(null)

      if (coverPreview) {
        URL.revokeObjectURL(
          coverPreview,
        )
      }

      setCoverPreview(null)
      return
    }

    try {
      validatePlanImage(file)

      if (coverPreview) {
        URL.revokeObjectURL(
          coverPreview,
        )
      }

      setCoverFile(file)
      setCoverPreview(
        URL.createObjectURL(file),
      )
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Choose a valid plan photo.',
      )
    }
  }

  useEffect(() => {
    let cancelled = false

    const load =
      async () => {
        try {
          const result =
            await getPlanCategories()

          if (!cancelled) {
            setCategories(
              result,
            )

            if (
              result.length > 0
            ) {
              setCategoryId(
                result[0].id,
              )
            }
          }
        } catch (error) {
          if (!cancelled) {
            setErrorMessage(
              error instanceof Error
                ? error.message
                : 'Unable to load categories.',
            )
          }
        } finally {
          if (!cancelled) {
            setLoadingCategories(
              false,
            )
          }
        }
      }

    void load()

    return () => {
      cancelled = true
    }
  }, [])

  const selectedCategory =
    useMemo(
      () =>
        categories.find(
          (category) =>
            category.id
            === categoryId,
        ),
      [
        categories,
        categoryId,
      ],
    )

  const submit =
    async (
      event: FormEvent,
    ) => {
      event.preventDefault()

      setErrorMessage('')

      if (!user) {
        navigate(
          '/signin',
        )

        return
      }

      if (
        !title.trim()
        || !categoryId
        || !date
        || !time
      ) {
        setErrorMessage(
          'Add a title, category, date, and time.',
        )

        return
      }

      const startDate =
        new Date(
          `${date}T${time}`,
        )

      if (
        Number.isNaN(
          startDate.getTime(),
        )
      ) {
        setErrorMessage(
          'Choose a valid date and time.',
        )

        return
      }

      if (
        startDate.getTime()
        <= Date.now()
      ) {
        setErrorMessage(
          'Your plan must start in the future.',
        )

        return
      }

      const capacityNumber =
        capacity.trim()
          ? Number(capacity)
          : null

      if (
        capacityNumber !== null
        && (
          !Number.isInteger(
            capacityNumber,
          )
          || capacityNumber < 2
        )
      ) {
        setErrorMessage(
          'Capacity must be at least 2 people.',
        )

        return
      }

      const priceNumber =
        Number(price || 0)

      if (
        Number.isNaN(
          priceNumber,
        )
        || priceNumber < 0
      ) {
        setErrorMessage(
          'Enter a valid price.',
        )

        return
      }

      const ageNumber =
        minimumAge.trim()
          ? Number(minimumAge)
          : null

      if (
        ageNumber !== null
        && (
          !Number.isInteger(
            ageNumber,
          )
          || ageNumber < 0
        )
      ) {
        setErrorMessage(
          'Enter a valid minimum age.',
        )

        return
      }

      setSubmitting(true)

      let uploadedCoverImageUrl:
        string | null = null

      try {
        if (coverFile) {
          uploadedCoverImageUrl =
            await uploadPlanImage(
              coverFile,
              user.id,
            )
        }

        const planCoordinates =
          await geocodePlanLocation({
            venue:
              venue.trim()
                || null,

            address:
              address.trim()
                || null,

            city:
              location.city,

            state:
              location.state,

            country:
              'US',
          })

        const result =
          await createPlan({
            creator_id:
              user.id,

            category_id:
              categoryId,

            title:
              title.trim(),

            description:
              description.trim()
                || null,
            cover_image_url:
              uploadedCoverImageUrl,

            starts_at:
              startDate
                .toISOString(),

            ends_at:
              null,

            venue_name:
              venue.trim()
                || null,

            address_line_1:
              address.trim()
                || null,

            city:
              location.city,

            state:
              location.state,

            country:
              'US',

            latitude:
              planCoordinates
                ?.latitude
                ?? null,

            longitude:
              planCoordinates
                ?.longitude
                ?? null,

            max_attendees:
              capacityNumber,

            price_cents:
              Math.round(
                priceNumber
                * 100,
              ),

            minimum_age:
              ageNumber,

            allow_guests:
              allowGuests,

            approval_required:
              approvalRequired,

            comments_enabled:
              commentsEnabled,

            visibility:
              'public',

            status:
              'published',
          })

        setPublishedPlan({
          id: result.id,
          title: result.title,
        })
      } catch (error) {
        if (uploadedCoverImageUrl) {
          await deletePlanImageByUrl(
            uploadedCoverImageUrl,
          )
        }

        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'JOIN could not publish your plan.',
        )
      } finally {
        setSubmitting(false)
      }
    }

  if (publishedPlan) {
    return (
      <div className="create-plan-shell">
        <section className="plan-success-card">
          <div className="plan-success-icon">
            <Check size={28} />
          </div>

          <div className="create-eyebrow">
            PLAN PUBLISHED
          </div>

          <h1>
            You're live.
          </h1>

          <p>
            <strong>
              {publishedPlan.title}
            </strong>
            {' '}has been published
            to the {location.city},
            {' '}{location.state} JOIN
            timeline.
          </p>

          <button
            type="button"
            className="publish-plan-button"
            onClick={() =>
              navigate('/')
            }
          >
            View {location.city} timeline
          </button>
        </section>
      </div>
    )
  }

  return (
    <div className="create-plan-shell">
      <header className="create-plan-topbar">
        <button
          type="button"
          onClick={() =>
            navigate('/')
          }
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <div className="create-plan-wordmark">
          J<span>O</span>IN
        </div>

        <div className="create-plan-city">
          <MapPin size={13} />
          {location.city},
          {' '}{location.state}
        </div>
      </header>

      <main className="create-plan-main">
        <section className="create-plan-heading">
          <div className="create-eyebrow">
            CREATE SOMETHING REAL
          </div>

          <h1>
            Create a Plan
          </h1>

          <p>
            Put something on the calendar
            and give people nearby a reason
            to JOIN.
          </p>
        </section>

                <section className="plan-photo-picker">
          <div className="plan-photo-picker-copy">
            <strong>Plan photo</strong>
            <span>
              Add a photo that makes people want to show up.
            </span>
          </div>

          <div className="plan-photo-stage">
            {coverPreview ? (
              <img
                src={coverPreview}
                alt="Plan cover preview"
              />
            ) : (
              <div className="plan-photo-empty">
                <span>📸</span>
                <strong>Add a cover photo</strong>
                <small>
                  JPG, PNG, WebP, HEIC or HEIF · max 8 MB
                </small>
              </div>
            )}

            <div className="plan-photo-actions">
              <label className="plan-photo-button">
                {coverPreview
                  ? 'Replace photo'
                  : 'Upload photo'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                  onChange={(event) =>
                    chooseCoverPhoto(
                      event.target.files?.[0]
                        ?? null,
                    )
                  }
                />
              </label>

              {coverPreview && (
                <button
                  type="button"
                  className="plan-photo-remove"
                  onClick={() =>
                    chooseCoverPhoto(null)
                  }
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </section>

        <form
          className="create-plan-form"
          onSubmit={submit}
        >
          <section className="create-form-card">
            <div className="form-section-title">
              <Sparkles size={17} />

              <div>
                <strong>
                  The plan
                </strong>

                <span>
                  What are people joining?
                </span>
              </div>
            </div>

            <label className="create-field">
              <span>PLAN TITLE</span>

              <input
                value={title}
                onChange={(event) =>
                  setTitle(
                    event.target.value,
                  )
                }
                maxLength={100}
                placeholder="Sunset basketball at the park"
              />
            </label>

            <label className="create-field">
              <span>DESCRIPTION</span>

              <textarea
                value={description}
                onChange={(event) =>
                  setDescription(
                    event.target.value,
                  )
                }
                maxLength={1000}
                rows={5}
                placeholder="Tell people what the vibe is, what to bring, and what to expect."
              />
            </label>

            <div className="create-field">
              <span>CATEGORY</span>

              {loadingCategories ? (
                <div className="category-loading">
                  Loading categories…
                </div>
              ) : (
                <div className="category-grid">
                  {categories.map(
                    (category) => (
                      <button
                        type="button"
                        key={category.id}
                        className={
                          categoryId
                          === category.id
                            ? 'is-selected'
                            : ''
                        }
                        onClick={() =>
                          setCategoryId(
                            category.id,
                          )
                        }
                      >
                        <b>
                          {category.icon}
                        </b>

                        <span>
                          {category.name}
                        </span>
                      </button>
                    ),
                  )}
                </div>
              )}
            </div>
          </section>

          <section className="create-form-card">
            <div className="form-section-title">
              <CalendarDays size={17} />

              <div>
                <strong>
                  When & where
                </strong>

                <span>
                  Your plan belongs to
                  the {location.city} timeline.
                </span>
              </div>
            </div>

            <div className="create-two-column">
              <label className="create-field">
                <span>DATE</span>

                <div className="field-with-icon">
                  <CalendarDays size={15} />

                  <input
                    type="date"
                    value={date}
                    onChange={(event) =>
                      setDate(
                        event.target.value,
                      )
                    }
                  />
                </div>
              </label>

              <label className="create-field">
                <span>START TIME</span>

                <div className="field-with-icon">
                  <Clock3 size={15} />

                  <input
                    type="time"
                    value={time}
                    onChange={(event) =>
                      setTime(
                        event.target.value,
                      )
                    }
                  />
                </div>
              </label>
            </div>

            <label className="create-field">
              <span>VENUE / PLACE</span>

              <div className="field-with-icon">
                <MapPin size={15} />

                <input
                  value={venue}
                  onChange={(event) =>
                    setVenue(
                      event.target.value,
                    )
                  }
                  placeholder="Curtis Hixon Waterfront Park"
                />
              </div>
            </label>

            <label className="create-field">
              <span>STREET ADDRESS</span>

              <input
                value={address}
                onChange={(event) =>
                  setAddress(
                    event.target.value,
                  )
                }
                placeholder="Optional"
              />
            </label>

            <div className="locked-city">
              <MapPin size={15} />

              <div>
                <span>
                  LOCAL TIMELINE
                </span>

                <strong>
                  {location.city},
                  {' '}{location.state}
                </strong>
              </div>

              <em>
                Selected from JOIN
              </em>
            </div>
          </section>

          <section className="create-form-card">
            <div className="form-section-title">
              <Users size={17} />

              <div>
                <strong>
                  Who can JOIN
                </strong>

                <span>
                  Set the size and ground rules.
                </span>
              </div>
            </div>

            <div className="create-two-column">
              <label className="create-field">
                <span>CAPACITY</span>

                <input
                  type="number"
                  min="2"
                  step="1"
                  value={capacity}
                  onChange={(event) =>
                    setCapacity(
                      event.target.value,
                    )
                  }
                  placeholder="Unlimited"
                />
              </label>

              <label className="create-field">
                <span>MINIMUM AGE</span>

                <input
                  type="number"
                  min="0"
                  step="1"
                  value={minimumAge}
                  onChange={(event) =>
                    setMinimumAge(
                      event.target.value,
                    )
                  }
                  placeholder="All ages"
                />
              </label>
            </div>

            <label className="create-field">
              <span>PRICE PER PERSON</span>

              <div className="field-with-icon">
                <DollarSign size={15} />

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={price}
                  onChange={(event) =>
                    setPrice(
                      event.target.value,
                    )
                  }
                />
              </div>
            </label>

            <div className="plan-options">
              <label>
                <input
                  type="checkbox"
                  checked={allowGuests}
                  onChange={(event) =>
                    setAllowGuests(
                      event.target.checked,
                    )
                  }
                />

                <span>
                  <strong>
                    Allow guests
                  </strong>

                  <small>
                    Members may bring someone.
                  </small>
                </span>
              </label>

              <label>
                <input
                  type="checkbox"
                  checked={approvalRequired}
                  onChange={(event) =>
                    setApprovalRequired(
                      event.target.checked,
                    )
                  }
                />

                <span>
                  <strong>
                    Require approval
                  </strong>

                  <small>
                    You approve people before they join.
                  </small>
                </span>
              </label>

              <label>
                <input
                  type="checkbox"
                  checked={commentsEnabled}
                  onChange={(event) =>
                    setCommentsEnabled(
                      event.target.checked,
                    )
                  }
                />

                <span>
                  <strong>
                    Plan conversation
                  </strong>

                  <small>
                    Allow members to discuss the plan.
                  </small>
                </span>
              </label>
            </div>
          </section>

          <aside className="create-plan-summary">
            <div className="summary-eyebrow">
              PREVIEW
            </div>

            <div className="summary-category">
              {selectedCategory?.icon ?? '✨'}
              {' '}
              {selectedCategory?.name
                ?? 'Choose category'}
            </div>

            <h2>
              {title.trim()
                || 'Your plan'}
            </h2>

            <div className="summary-line">
              <CalendarDays size={14} />
              {date || 'Choose date'}
              {' · '}
              {time || 'Choose time'}
            </div>

            <div className="summary-line">
              <MapPin size={14} />
              {venue.trim()
                || `${location.city}, ${location.state}`}
            </div>

            <div className="summary-line">
              <Users size={14} />
              {capacity
                ? `${capacity} spots`
                : 'Open capacity'}
            </div>

            <div className="summary-line">
              <DollarSign size={14} />
              {Number(price) > 0
                ? `$${Number(price).toFixed(2)}`
                : 'Free'}
            </div>

            <div className="summary-local">
              <ShieldCheck size={15} />

              <span>
                Publishing to
                <strong>
                  {location.city},
                  {' '}{location.state}
                </strong>
              </span>
            </div>

            {errorMessage && (
              <div className="create-error">
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              className="publish-plan-button"
              disabled={
                submitting
                || loadingCategories
              }
            >
              {submitting
                ? 'Publishing…'
                : 'Publish Plan'}
            </button>

            <small className="publish-note">
              Your plan becomes visible
              on the local JOIN timeline.
            </small>
          </aside>
        </form>
      </main>
    </div>
  )
}
