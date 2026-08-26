import {
  supabase,
} from '../../../lib/supabase'

const MESSAGE_MEDIA_BUCKET =
  'message-media'

const MAX_MESSAGE_MEDIA_BYTES =
  50 * 1024 * 1024

const SIGNED_URL_LIFETIME_SECONDS =
  60 * 60

const ALLOWED_IMAGE_TYPES =
  new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
  ])

const ALLOWED_VIDEO_TYPES =
  new Set([
    'video/mp4',
    'video/webm',
    'video/quicktime',
  ])

const ALLOWED_FILE_TYPES =
  new Set([
    'application/pdf',
    'text/plain',
  ])

export type MessageMediaType =
  | 'image'
  | 'video'
  | 'file'

export type MessageAttachmentRow = {
  id: string
  message_id: string
  uploader_id: string
  storage_path: string
  file_name: string
  mime_type: string
  file_size: number
  media_type: MessageMediaType
  width: number | null
  height: number | null
  duration_seconds: number | null
  created_at: string
}

export type MessageAttachment =
  MessageAttachmentRow & {
    signedUrl: string
  }

export type UploadMessageAttachmentInput = {
  messageId: string
  conversationId: string
  uploaderId: string
  file: File
  width?: number | null
  height?: number | null
  durationSeconds?: number | null
}

function getMediaType(
  mimeType: string,
): MessageMediaType {
  if (
    ALLOWED_IMAGE_TYPES.has(
      mimeType,
    )
  ) {
    return 'image'
  }

  if (
    ALLOWED_VIDEO_TYPES.has(
      mimeType,
    )
  ) {
    return 'video'
  }

  if (
    ALLOWED_FILE_TYPES.has(
      mimeType,
    )
  ) {
    return 'file'
  }

  throw new Error(
    'Unsupported attachment type.',
  )
}

function sanitizeFileName(
  fileName: string,
): string {
  const cleaned =
    fileName
      .trim()
      .replace(
        /[^a-zA-Z0-9._-]+/g,
        '-',
      )
      .replace(
        /-+/g,
        '-',
      )
      .replace(
        /^[-.]+|[-.]+$/g,
        '',
      )

  return (
    cleaned
    || 'attachment'
  )
}

function createUniqueToken(): string {
  if (
    typeof crypto !== 'undefined'
    && typeof crypto.randomUUID
      === 'function'
  ) {
    return crypto.randomUUID()
  }

  return [
    Date.now().toString(36),
    Math.random()
      .toString(36)
      .slice(2),
  ].join('-')
}

function buildStoragePath(
  uploaderId: string,
  conversationId: string,
  fileName: string,
): string {
  const safeFileName =
    sanitizeFileName(
      fileName,
    )

  const uniqueToken =
    createUniqueToken()

  return [
    uploaderId,
    conversationId,
    `${uniqueToken}-${safeFileName}`,
  ].join('/')
}

export function validateMessageMediaFile(
  file: File,
): MessageMediaType {
  if (
    file.size <= 0
  ) {
    throw new Error(
      'The selected attachment is empty.',
    )
  }

  if (
    file.size
    > MAX_MESSAGE_MEDIA_BYTES
  ) {
    throw new Error(
      'Attachments must be 50 MB or smaller.',
    )
  }

  return getMediaType(
    file.type,
  )
}

async function createSignedUrl(
  storagePath: string,
): Promise<string> {
  const {
    data,
    error,
  } = await supabase
    .storage
    .from(
      MESSAGE_MEDIA_BUCKET,
    )
    .createSignedUrl(
      storagePath,
      SIGNED_URL_LIFETIME_SECONDS,
    )

  if (error) {
    throw error
  }

  if (!data?.signedUrl) {
    throw new Error(
      'Could not create attachment URL.',
    )
  }

  return data.signedUrl
}

export async function uploadMessageAttachment(
  input:
    UploadMessageAttachmentInput,
): Promise<MessageAttachment> {
  const {
    messageId,
    conversationId,
    uploaderId,
    file,
    width = null,
    height = null,
    durationSeconds = null,
  } = input

  const mediaType =
    validateMessageMediaFile(
      file,
    )

  const storagePath =
    buildStoragePath(
      uploaderId,
      conversationId,
      file.name,
    )

  const {
    error: uploadError,
  } = await supabase
    .storage
    .from(
      MESSAGE_MEDIA_BUCKET,
    )
    .upload(
      storagePath,
      file,
      {
        cacheControl: '3600',
        upsert: false,
        contentType:
          file.type,
      },
    )

  if (uploadError) {
    throw uploadError
  }

  try {
    const {
      data,
      error,
    } = await supabase
      .from(
        'message_attachments',
      )
      .insert({
        message_id:
          messageId,

        uploader_id:
          uploaderId,

        storage_path:
          storagePath,

        file_name:
          file.name,

        mime_type:
          file.type,

        file_size:
          file.size,

        media_type:
          mediaType,

        width,

        height,

        duration_seconds:
          durationSeconds,
      })
      .select(`
        id,
        message_id,
        uploader_id,
        storage_path,
        file_name,
        mime_type,
        file_size,
        media_type,
        width,
        height,
        duration_seconds,
        created_at
      `)
      .single()

    if (error) {
      throw error
    }

    const row =
      data as MessageAttachmentRow

    const signedUrl =
      await createSignedUrl(
        row.storage_path,
      )

    return {
      ...row,
      signedUrl,
    }
  } catch (error) {
    await supabase
      .storage
      .from(
        MESSAGE_MEDIA_BUCKET,
      )
      .remove([
        storagePath,
      ])

    throw error
  }
}

export async function getMessageAttachments(
  messageIds: string[],
): Promise<
  Map<
    string,
    MessageAttachment[]
  >
> {
  const uniqueIds =
    Array.from(
      new Set(
        messageIds.filter(
          Boolean,
        ),
      ),
    )

  if (
    uniqueIds.length === 0
  ) {
    return new Map()
  }

  const {
    data,
    error,
  } = await supabase
    .from(
      'message_attachments',
    )
    .select(`
      id,
      message_id,
      uploader_id,
      storage_path,
      file_name,
      mime_type,
      file_size,
      media_type,
      width,
      height,
      duration_seconds,
      created_at
    `)
    .in(
      'message_id',
      uniqueIds,
    )
    .order(
      'created_at',
      {
        ascending: true,
      },
    )

  if (error) {
    throw error
  }

  const rows =
    (
      data
      ?? []
    ) as MessageAttachmentRow[]

  const signedResults =
    await Promise.all(
      rows.map(
        async row => ({
          ...row,

          signedUrl:
            await createSignedUrl(
              row.storage_path,
            ),
        }),
      ),
    )

  const grouped =
    new Map<
      string,
      MessageAttachment[]
    >()

  for (
    const attachment
    of signedResults
  ) {
    const list =
      grouped.get(
        attachment.message_id,
      )
      ?? []

    list.push(
      attachment,
    )

    grouped.set(
      attachment.message_id,
      list,
    )
  }

  return grouped
}

export async function deleteMessageAttachment(
  attachment:
    Pick<
      MessageAttachmentRow,
      | 'id'
      | 'storage_path'
    >,
): Promise<void> {
  const {
    error: databaseError,
  } = await supabase
    .from(
      'message_attachments',
    )
    .delete()
    .eq(
      'id',
      attachment.id,
    )

  if (databaseError) {
    throw databaseError
  }

  const {
    error: storageError,
  } = await supabase
    .storage
    .from(
      MESSAGE_MEDIA_BUCKET,
    )
    .remove([
      attachment.storage_path,
    ])

  if (storageError) {
    throw storageError
  }
}

export const MESSAGE_MEDIA_LIMITS = {
  maxBytes:
    MAX_MESSAGE_MEDIA_BYTES,

  signedUrlLifetimeSeconds:
    SIGNED_URL_LIFETIME_SECONDS,

  acceptedMimeTypes: [
    ...ALLOWED_IMAGE_TYPES,
    ...ALLOWED_VIDEO_TYPES,
    ...ALLOWED_FILE_TYPES,
  ],
} as const
