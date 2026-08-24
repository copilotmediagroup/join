import { supabase } from '../../../lib/supabase'

const PLAN_IMAGE_BUCKET = 'plan-images'
const MAX_PLAN_IMAGE_BYTES = 8 * 1024 * 1024

const ALLOWED_PLAN_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
])

function safeExtension(file: File) {
  const fromName =
    file.name
      .split('.')
      .pop()
      ?.toLowerCase()
      .replace(/[^a-z0-9]/g, '')

  if (fromName) {
    return fromName
  }

  switch (file.type) {
    case 'image/png':
      return 'png'
    case 'image/webp':
      return 'webp'
    case 'image/heic':
      return 'heic'
    case 'image/heif':
      return 'heif'
    default:
      return 'jpg'
  }
}

export function validatePlanImage(file: File) {
  if (!ALLOWED_PLAN_IMAGE_TYPES.has(file.type)) {
    throw new Error(
      'Choose a JPG, PNG, WebP, HEIC, or HEIF image.',
    )
  }

  if (file.size > MAX_PLAN_IMAGE_BYTES) {
    throw new Error(
      'Plan photos must be 8 MB or smaller.',
    )
  }
}

export async function uploadPlanImage(
  file: File,
  userId: string,
) {
  validatePlanImage(file)

  const extension =
    safeExtension(file)

  const uniquePart =
    `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 10)}`

  const path =
    `${userId}/${uniquePart}.${extension}`

  const {
    error,
  } = await supabase.storage
    .from(PLAN_IMAGE_BUCKET)
    .upload(
      path,
      file,
      {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type,
      },
    )

  if (error) {
    throw error
  }

  const {
    data,
  } = supabase.storage
    .from(PLAN_IMAGE_BUCKET)
    .getPublicUrl(path)

  if (!data.publicUrl) {
    throw new Error(
      'JOIN could not create a public URL for the plan photo.',
    )
  }

  return data.publicUrl
}

function storagePathFromPublicUrl(
  publicUrl: string,
) {
  const marker =
    `/storage/v1/object/public/${PLAN_IMAGE_BUCKET}/`

  const index =
    publicUrl.indexOf(marker)

  if (index === -1) {
    return null
  }

  const encodedPath =
    publicUrl.slice(
      index + marker.length,
    )

  try {
    return decodeURIComponent(
      encodedPath,
    )
  } catch {
    return encodedPath
  }
}

export async function deletePlanImageByUrl(
  publicUrl: string | null | undefined,
) {
  if (!publicUrl) {
    return
  }

  const path =
    storagePathFromPublicUrl(
      publicUrl,
    )

  if (!path) {
    return
  }

  const {
    error,
  } = await supabase.storage
    .from(PLAN_IMAGE_BUCKET)
    .remove([path])

  if (error) {
    console.warn(
      'JOIN could not remove old plan image:',
      error.message,
    )
  }
}
