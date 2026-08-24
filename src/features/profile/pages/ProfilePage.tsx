import {
  Camera,
  ChevronLeft,
  Trash2,
  UserRound,
} from 'lucide-react'
import {
  useEffect,
  useState,
  type ChangeEvent,
} from 'react'
import {
  useNavigate,
} from 'react-router-dom'
import {
  useAuth,
} from '../../auth/useAuth'
import {
  removeProfileAvatar,
  uploadProfileAvatar,
  validateAvatarFile,
} from '../services/profileAvatarService'

export function ProfilePage() {
  const navigate =
    useNavigate()

  const {
    user,
  } = useAuth()

  const [
    uploading,
    setUploading,
  ] = useState(false)

  const [
    removing,
    setRemoving,
  ] = useState(false)

  const [
    localAvatarUrl,
    setLocalAvatarUrl,
  ] =
    useState<string | null>(
      null,
    )

  const [
    message,
    setMessage,
  ] = useState('')

  const [
    errorMessage,
    setErrorMessage,
  ] = useState('')

  const displayName =
    typeof user
      ?.user_metadata
      ?.display_name ===
      'string'
      ? user.user_metadata
          .display_name
      : 'JOIN Member'

  const metadataAvatar =
    typeof user
      ?.user_metadata
      ?.avatar_url ===
      'string'
      ? user.user_metadata
          .avatar_url
      : null

  const avatarUrl =
    localAvatarUrl
    ?? metadataAvatar

  useEffect(() => {
    setLocalAvatarUrl(
      metadataAvatar,
    )
  }, [
    metadataAvatar,
  ])

  const handlePhoto =
    async (
      event:
        ChangeEvent<HTMLInputElement>,
    ) => {
      const file =
        event.target
          .files?.[0]

      if (
        !file
        || !user
      ) {
        return
      }

      setMessage('')
      setErrorMessage('')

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

      setUploading(true)

      const result =
        await uploadProfileAvatar(
          user.id,
          file,
        )

      setUploading(false)

      if (result.error) {
        setErrorMessage(
          result.error.message,
        )
        return
      }

      setLocalAvatarUrl(
        result.avatarUrl,
      )

      setMessage(
        'Profile photo updated.',
      )

      event.target.value = ''
    }

  const handleRemove =
    async () => {
      if (!user) {
        return
      }

      setMessage('')
      setErrorMessage('')
      setRemoving(true)

      const {
        error,
      } =
        await removeProfileAvatar(
          user.id,
        )

      setRemoving(false)

      if (error) {
        setErrorMessage(
          error.message,
        )
        return
      }

      setLocalAvatarUrl(
        null,
      )

      setMessage(
        'Profile photo removed.',
      )
    }

  return (
    <main className="profile-page">
      <button
        type="button"
        className="profile-back"
        onClick={() =>
          navigate(
            '/account',
          )
        }
      >
        <ChevronLeft
          size={17}
        />
        Account settings
      </button>

      <div className="profile-heading">
        <span>
          PROFILE
        </span>

        <h1>
          Your JOIN profile
        </h1>

        <p>
          This is how people
          across your city will
          recognize you.
        </p>
      </div>

      <section className="profile-card">
        <div className="profile-photo-section">
          <div className="profile-photo">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
              />
            ) : (
              <UserRound
                size={38}
              />
            )}
          </div>

          <div className="profile-photo-copy">
            <h2>
              Profile photo
            </h2>

            <p>
              Use a clear photo
              so people know who
              they're joining.
            </p>

            <div className="profile-photo-actions">
              <label className="profile-upload-button">
                <Camera
                  size={16}
                />

                {uploading
                  ? 'Uploading…'
                  : avatarUrl
                    ? 'Change photo'
                    : 'Add photo'}

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={
                    uploading
                    || removing
                  }
                  onChange={
                    handlePhoto
                  }
                />
              </label>

              {avatarUrl && (
                <button
                  type="button"
                  className="profile-remove-button"
                  disabled={
                    uploading
                    || removing
                  }
                  onClick={() =>
                    void handleRemove()
                  }
                >
                  <Trash2
                    size={15}
                  />

                  {removing
                    ? 'Removing…'
                    : 'Remove'}
                </button>
              )}
            </div>

            <small>
              JPG, PNG or WEBP ·
              Maximum 5 MB
            </small>
          </div>
        </div>

        <div className="profile-identity-preview">
          <span>
            DISPLAY NAME
          </span>

          <strong>
            {displayName}
          </strong>
        </div>

        {message && (
          <div className="profile-message is-success">
            {message}
          </div>
        )}

        {errorMessage && (
          <div className="profile-message is-error">
            {errorMessage}
          </div>
        )}
      </section>
    </main>
  )
}
