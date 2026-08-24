import {
  ArrowLeft,
  CalendarDays,
  Check,
  MapPin,
  Save,
} from 'lucide-react'

import {
  type FormEvent,
  useEffect,
  useState,
} from 'react'

import {
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  useNavigate,
  useParams,
} from 'react-router-dom'

import {
  useAuth,
} from '../../auth/useAuth'

import {
  getOwnedPlan,
  getPlanCategories,
  updateOwnedPlan,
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

function datePart(
  value: string,
) {
  const date =
    new Date(value)

  const adjusted =
    new Date(
      date.getTime()
      - date
        .getTimezoneOffset()
        * 60000,
    )

  return adjusted
    .toISOString()
    .slice(0,10)
}

function timePart(
  value: string,
) {
  return new Date(
    value,
  )
    .toLocaleTimeString(
      undefined,
      {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
      },
    )
}

export function EditPlanPage() {
  const {
    planId,
  } = useParams()

  const {
    user,
  } = useAuth()

  const navigate =
    useNavigate()

  const queryClient =
    useQueryClient()

  const [
    categories,
    setCategories,
  ] =
    useState<PlanCategory[]>(
      [],
    )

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
  ] =
    useState<number>(1)

  const [
    date,
    setDate,
  ] = useState('')

  const [
    time,
    setTime,
  ] = useState('')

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
    initialized,
    setInitialized,
  ] = useState(false)

  const [
    saving,
    setSaving,
  ] = useState(false)

  const [
    saved,
    setSaved,
  ] = useState(false)

  const [
    errorMessage,
    setErrorMessage,
  ] = useState('')

  const [
    coverFile,
    setCoverFile,
  ] = useState<File | null>(null)

  const [
    coverPreview,
    setCoverPreview,
  ] = useState<string | null>(null)

  const [
    existingCoverImageUrl,
    setExistingCoverImageUrl,
  ] = useState<string | null>(null)

  const [
    removeExistingCover,
    setRemoveExistingCover,
  ] = useState(false)

  const chooseCoverPhoto = (
    file: File | null,
  ) => {
    setErrorMessage('')

    if (!file) {
      return
    }

    try {
      validatePlanImage(file)

      if (
        coverPreview
        && coverPreview.startsWith(
          'blob:',
        )
      ) {
        URL.revokeObjectURL(
          coverPreview,
        )
      }

      setCoverFile(file)
      setRemoveExistingCover(false)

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

  const removeCoverPhoto = () => {
    if (
      coverPreview
      && coverPreview.startsWith(
        'blob:',
      )
    ) {
      URL.revokeObjectURL(
        coverPreview,
      )
    }

    setCoverFile(null)
    setCoverPreview(null)
    setRemoveExistingCover(true)
    setErrorMessage('')
  }

  const planQuery =
    useQuery({
      queryKey: [
        'owned-plan',
        planId,
        user?.id,
      ],

      queryFn: () =>
        getOwnedPlan(
          planId!,
          user!.id,
        ),

      enabled:
        Boolean(
          planId
          && user,
        ),
    })

  useEffect(() => {
    void getPlanCategories()
      .then(
        setCategories,
      )
      .catch(() => {
        // Existing plan can still load.
      })
  }, [])

  useEffect(() => {
    if (
      !planQuery.data
      || initialized
    ) {
      return
    }

    const plan =
      planQuery.data

    setTitle(
      plan.title ?? '',
    )

    setDescription(
      plan.description ?? '',
    )


    setExistingCoverImageUrl(
      plan.cover_image_url
        ?? null,
    )

    setCoverPreview(
      plan.cover_image_url
        ?? null,
    )

setCategoryId(
      plan.category_id ?? 1,
    )

    setDate(
      datePart(
        plan.starts_at,
      ),
    )

    setTime(
      timePart(
        plan.starts_at,
      ),
    )

    setVenue(
      plan.venue_name ?? '',
    )

    setAddress(
      plan.address_line_1
      ?? '',
    )

    setCapacity(
      plan.max_attendees
        ? String(
            plan.max_attendees,
          )
        : '',
    )

    setPrice(
      String(
        (
          Number(
            plan.price_cents
            ?? 0,
          )
          / 100
        ).toFixed(2),
      ),
    )

    setMinimumAge(
      plan.minimum_age
        === null
        || plan.minimum_age
        === undefined
        ? ''
        : String(
            plan.minimum_age,
          ),
    )

    setAllowGuests(
      Boolean(
        plan.allow_guests,
      ),
    )

    setApprovalRequired(
      Boolean(
        plan.approval_required,
      ),
    )

    setCommentsEnabled(
      Boolean(
        plan.comments_enabled,
      ),
    )

    setInitialized(true)
  }, [
    initialized,
    planQuery.data,
  ])

  const submit =
    async (
      event:
        FormEvent,
    ) => {
      event.preventDefault()

      if (
        !user
        || !planId
      ) {
        return
      }

      setErrorMessage('')
      setSaved(false)

      const startsAt =
        new Date(
          `${date}T${time}`,
        )

      if (
        !title.trim()
        || Number.isNaN(
          startsAt.getTime(),
        )
      ) {
        setErrorMessage(
          'Add a valid title, date and time.',
        )

        return
      }

      setSaving(true)

      let uploadedCoverImageUrl:
        string | null = null

      try {
        let nextCoverImageUrl =
          removeExistingCover
            ? null
            : existingCoverImageUrl

        if (coverFile) {
          uploadedCoverImageUrl =
            await uploadPlanImage(
              coverFile,
              user.id,
            )

          nextCoverImageUrl =
            uploadedCoverImageUrl
        }
        await updateOwnedPlan(
          planId,
          user.id,
          {
            category_id:
              categoryId,

            title:
              title.trim(),

            description:
              description.trim()
                || null,


            cover_image_url:
              nextCoverImageUrl,
starts_at:
              startsAt
                .toISOString(),

            venue_name:
              venue.trim()
                || null,

            address_line_1:
              address.trim()
                || null,

            max_attendees:
              capacity
                ? Number(
                    capacity,
                  )
                : null,

            price_cents:
              Math.round(
                Number(
                  price || 0,
                )
                * 100,
              ),

            minimum_age:
              minimumAge
                ? Number(
                    minimumAge,
                  )
                : null,

            allow_guests:
              allowGuests,

            approval_required:
              approvalRequired,

            comments_enabled:
              commentsEnabled,
          },
        )

        if (
          existingCoverImageUrl
          && existingCoverImageUrl !== nextCoverImageUrl
        ) {
          await deletePlanImageByUrl(
            existingCoverImageUrl,
          )
        }

        setExistingCoverImageUrl(
          nextCoverImageUrl,
        )
        setCoverPreview(
          nextCoverImageUrl,
        )
        setCoverFile(null)
        setRemoveExistingCover(false)

        await Promise.all([
          queryClient
            .invalidateQueries({
              queryKey: [
                'my-plans',
              ],
            }),

          queryClient
            .invalidateQueries({
              queryKey: [
                'city-timeline',
              ],
            }),

          queryClient
            .invalidateQueries({
              queryKey: [
                'owned-plan',
              ],
            }),
        ])

        setSaved(true)
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Could not save changes.',
        )
      } finally {
        setSaving(false)
      }
    }

  if (
    planQuery.isLoading
  ) {
    return (
      <div className="create-plan-shell">
        <div className="plan-success-card">
          Loading plan…
        </div>
      </div>
    )
  }

  if (
    planQuery.error
    || !planQuery.data
  ) {
    return (
      <div className="create-plan-shell">
        <section className="plan-success-card">
          <h1>
            Plan unavailable.
          </h1>

          <p>
            This plan could not be
            loaded or you are not
            its creator.
          </p>

          <button
            type="button"
            className="publish-plan-button"
            onClick={() =>
              navigate(
                '/my-plans',
              )
            }
          >
            Back to My Plans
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
            navigate(
              '/my-plans',
            )
          }
        >
          <ArrowLeft
            size={16}
          />
          My Plans
        </button>

        <div className="create-plan-wordmark">
          J<span>O</span>IN
        </div>

        <div className="create-plan-city">
          <MapPin
            size={13}
          />

          {planQuery.data.city},
          {' '}
          {planQuery.data.state}
        </div>
      </header>

      <main className="create-plan-main">
        <section className="create-plan-heading">
          <div className="create-eyebrow">
            ORGANIZER CONTROLS
          </div>

          <h1>
            Edit Plan
          </h1>

          <p>
            Changes update the
            live JOIN timeline.
          </p>
        </section>

        <section className="plan-photo-picker edit-plan-photo-picker">
          <div className="plan-photo-picker-copy">
            <strong>
              Plan photo
            </strong>

            <span>
              This is the image people see on your JOIN card.
            </span>
          </div>

          <div className="plan-photo-stage">
            {coverPreview ? (
              <img
                src={coverPreview}
                alt="Plan cover"
              />
            ) : (
              <div className="plan-photo-empty">
                <span>
                  📸
                </span>

                <strong>
                  No cover photo
                </strong>

                <small>
                  Add one to make this plan stand out.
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
                      event.target
                        .files?.[0]
                        ?? null,
                    )
                  }
                />
              </label>

              {coverPreview && (
                <button
                  type="button"
                  className="plan-photo-remove"
                  onClick={
                    removeCoverPhoto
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
              <CalendarDays
                size={17}
              />

              <div>
                <strong>
                  Plan details
                </strong>

                <span>
                  Edit what members
                  will see.
                </span>
              </div>
            </div>

            <label className="create-field">
              <span>
                PLAN TITLE
              </span>

              <input
                value={title}
                onChange={(event) =>
                  setTitle(
                    event.target.value,
                  )
                }
              />
            </label>

            <label className="create-field">
              <span>
                DESCRIPTION
              </span>

              <textarea
                rows={5}
                value={description}
                onChange={(event) =>
                  setDescription(
                    event.target.value,
                  )
                }
              />
            </label>

            <div className="create-field">
              <span>
                CATEGORY
              </span>

              <div className="category-grid">
                {categories.map(
                  (category) => (
                    <button
                      type="button"
                      key={
                        category.id
                      }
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
            </div>
          </section>

          <section className="create-form-card">
            <div className="create-two-column">
              <label className="create-field">
                <span>
                  DATE
                </span>

                <input
                  type="date"
                  value={date}
                  onChange={(event) =>
                    setDate(
                      event.target.value,
                    )
                  }
                />
              </label>

              <label className="create-field">
                <span>
                  TIME
                </span>

                <input
                  type="time"
                  value={time}
                  onChange={(event) =>
                    setTime(
                      event.target.value,
                    )
                  }
                />
              </label>
            </div>

            <label className="create-field">
              <span>
                VENUE
              </span>

              <input
                value={venue}
                onChange={(event) =>
                  setVenue(
                    event.target.value,
                  )
                }
              />
            </label>

            <label className="create-field">
              <span>
                ADDRESS
              </span>

              <input
                value={address}
                onChange={(event) =>
                  setAddress(
                    event.target.value,
                  )
                }
              />
            </label>
          </section>

          <section className="create-form-card">
            <div className="create-two-column">
              <label className="create-field">
                <span>
                  CAPACITY
                </span>

                <input
                  type="number"
                  min="2"
                  value={capacity}
                  onChange={(event) =>
                    setCapacity(
                      event.target.value,
                    )
                  }
                />
              </label>

              <label className="create-field">
                <span>
                  MINIMUM AGE
                </span>

                <input
                  type="number"
                  min="0"
                  value={minimumAge}
                  onChange={(event) =>
                    setMinimumAge(
                      event.target.value,
                    )
                  }
                />
              </label>
            </div>

            <label className="create-field">
              <span>
                PRICE
              </span>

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
                </span>
              </label>
            </div>
          </section>

          <aside className="create-plan-summary">
            <div className="summary-eyebrow">
              LIVE PLAN
            </div>

            <h2>
              {title}
            </h2>

            <div className="summary-line">
              <MapPin
                size={14}
              />

              {
                planQuery.data.city
              },
              {' '}
              {
                planQuery.data.state
              }
            </div>

            {saved && (
              <div className="auth-message is-success">
                <Check
                  size={13}
                />
                Changes saved.
              </div>
            )}

            {errorMessage && (
              <div className="create-error">
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              className="publish-plan-button"
              disabled={saving}
            >
              <Save
                size={14}
              />

              {saving
                ? 'Saving…'
                : 'Save Changes'}
            </button>
          </aside>
        </form>
      </main>
    </div>
  )
}
