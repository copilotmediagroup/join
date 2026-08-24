import {
  supabase,
} from '../../../lib/supabase'

const AVATAR_BUCKET =
  'avatars'

const MAX_AVATAR_BYTES =
  5 * 1024 * 1024

const ALLOWED_TYPES =
  new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
  ])

function extensionForFile(
  file: File,
) {
  if (
    file.type === 'image/png'
  ) {
    return 'png'
  }

  if (
    file.type === 'image/webp'
  ) {
    return 'webp'
  }

  return 'jpg'
}

export function validateAvatarFile(
  file: File,
): string | null {
  if (
    !ALLOWED_TYPES.has(
      file.type,
    )
  ) {
    return (
      'Use a JPG, PNG, or WEBP photo.'
    )
  }

  if (
    file.size >
    MAX_AVATAR_BYTES
  ) {
    return (
      'Profile photos must be 5 MB or smaller.'
    )
  }

  return null
}

export async function uploadProfileAvatar(
  userId: string,
  file: File,
) {
  const validationError =
    validateAvatarFile(file)

  if (validationError) {
    return {
      avatarUrl: null,
      error:
        new Error(
          validationError,
        ),
    }
  }

  const extension =
    extensionForFile(file)

  const objectPath =
    `${userId}/avatar-${Date.now()}.${extension}`

  const {
    error: uploadError,
  } =
    await supabase.storage
      .from(
        AVATAR_BUCKET,
      )
      .upload(
        objectPath,
        file,
        {
          cacheControl:
            '3600',
          upsert: true,
          contentType:
            file.type,
        },
      )

  if (uploadError) {
    return {
      avatarUrl: null,
      error:
        uploadError,
    }
  }

  const {
    data: publicData,
  } =
    supabase.storage
      .from(
        AVATAR_BUCKET,
      )
      .getPublicUrl(
        objectPath,
      )

  const avatarUrl =
    publicData.publicUrl

  const {
    error: profileError,
  } =
    await supabase
      .from('profiles')
      .update({
        avatar_url:
          avatarUrl,
      })
      .eq(
        'id',
        userId,
      )

  if (profileError) {
    return {
      avatarUrl: null,
      error:
        profileError,
    }
  }

  const {
    error: metadataError,
  } =
    await supabase.auth
      .updateUser({
        data: {
          avatar_url:
            avatarUrl,
        },
      })

  if (metadataError) {
    return {
      avatarUrl: null,
      error:
        metadataError,
    }
  }

  return {
    avatarUrl,
    error: null,
  }
}

export async function removeProfileAvatar(
  userId: string,
) {
  const {
    error: profileError,
  } =
    await supabase
      .from('profiles')
      .update({
        avatar_url:
          null,
      })
      .eq(
        'id',
        userId,
      )

  if (profileError) {
    return {
      error:
        profileError,
    }
  }

  const {
    error: metadataError,
  } =
    await supabase.auth
      .updateUser({
        data: {
          avatar_url:
            null,
        },
      })

  return {
    error:
      metadataError,
  }
}
