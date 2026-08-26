import {
  ArrowLeft,
  FileText,
  Image,
  MessageCircle,
  Paperclip,
  Send,
  X,
} from 'lucide-react'

import {
  FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import {
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  useNavigate,
  useSearchParams,
} from 'react-router-dom'

import {
  useAuth,
} from '../../auth/useAuth'

import {
  getPublicProfile,
} from '../../profile/services/publicProfileService'

import {
  supabase,
} from '../../../lib/supabase'

import {
  getConversationMembers,
  getConversationMessages,
  listConversations,
  markConversationRead,
  sendMessage,
} from '../services/messageService'

import {
  getMessageAttachments,
  uploadMessageAttachment,
  validateMessageMediaFile,
  type MessageAttachment,
} from '../services/messageMediaService'

import './messages.css'

function initials(
  name: string,
) {
  const parts =
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)

  if (
    parts.length === 0
  ) {
    return 'J'
  }

  if (
    parts.length === 1
  ) {
    return parts[0]
      .slice(0, 1)
      .toUpperCase()
  }

  return (
    parts[0]
      .slice(0, 1)
    +
    parts[
      parts.length - 1
    ]
      .slice(0, 1)
  ).toUpperCase()
}

function formatTime(
  value: string,
) {
  return new Date(
    value,
  ).toLocaleTimeString(
    undefined,
    {
      hour: 'numeric',
      minute: '2-digit',
    },
  )
}

function formatConversationTime(
  value: string,
) {
  const date =
    new Date(value)

  const today =
    new Date()

  if (
    date.toDateString()
    === today.toDateString()
  ) {
    return formatTime(
      value,
    )
  }

  return date
    .toLocaleDateString(
      undefined,
      {
        month: 'short',
        day: 'numeric',
      },
    )
}

export function MessagesPage() {
  const {
    user,
  } = useAuth()

  const navigate =
    useNavigate()

  const queryClient =
    useQueryClient()

  const [
    searchParams,
    setSearchParams,
  ] = useSearchParams()

  const [
    draft,
    setDraft,
  ] = useState('')

  const [
    sending,
    setSending,
  ] = useState(false)

  const [
    pendingFile,
    setPendingFile,
  ] = useState<File | null>(null)

  const [
    mediaError,
    setMediaError,
  ] = useState<string | null>(null)

  const fileInputRef =
    useRef<HTMLInputElement | null>(
      null,
    )

  const [
    otherUserTyping,
    setOtherUserTyping,
  ] = useState(false)

  const threadRef =
    useRef<HTMLDivElement | null>(
      null,
    )

  const typingChannelRef =
    useRef<ReturnType<
      typeof supabase.channel
    > | null>(
      null,
    )

  const typingTimeoutRef =
    useRef<number | null>(
      null,
    )

  const typingActiveRef =
    useRef(false)

  const selectedConversationId =
    searchParams.get(
      'conversation',
    )

  const conversationsQuery =
    useQuery({
      queryKey: [
        'conversations',
        user?.id,
      ],

      queryFn: () =>
        listConversations(
          user!.id,
        ),

      enabled:
        Boolean(user?.id),
    })

  const messagesQuery =
    useQuery({
      queryKey: [
        'conversation-messages',
        selectedConversationId,
      ],

      queryFn: () =>
        getConversationMessages(
          selectedConversationId!,
        ),

      enabled:
        Boolean(
          user?.id
          && selectedConversationId,
        ),
    })

  const attachmentMessageIds =
    (
      messagesQuery.data
      ?? []
    ).map(
      message =>
        message.id,
    )

  const attachmentsQuery =
    useQuery({
      queryKey: [
        'message-attachments',
        selectedConversationId,
      ],

      queryFn: () =>
        getMessageAttachments(
          attachmentMessageIds,
        ),

      enabled:
        Boolean(
          user?.id
          && selectedConversationId
          && attachmentMessageIds
            .length > 0,
        ),

      placeholderData:
        previousData =>
          previousData,
    })

  const membersQuery =
    useQuery({
      queryKey: [
        'conversation-members',
        selectedConversationId,
      ],

      queryFn: () =>
        getConversationMembers(
          selectedConversationId!,
        ),

      enabled:
        Boolean(
          user?.id
          && selectedConversationId,
        ),
    })

  const otherMember =
    useMemo(
      () =>
        membersQuery.data
          ?.find(
            member =>
              member.user_id
              !== user?.id,
          )
        ?? null,
      [
        membersQuery.data,
        user?.id,
      ],
    )

  const otherMemberId =
    otherMember?.user_id
    ?? null

  const otherProfileQuery =
    useQuery({
      queryKey: [
        'public-profile',
        otherMemberId,
      ],

      queryFn: () =>
        getPublicProfile(
          otherMemberId!,
        ),

      enabled:
        Boolean(otherMemberId),
    })

  useEffect(
    () => {
      if (
        !selectedConversationId
        || !user?.id
      ) {
        return
      }

      void markConversationRead(
        selectedConversationId,
        user.id,
      ).then(() => {
        void queryClient
          .invalidateQueries({
            queryKey: [
              'conversation-members',
              selectedConversationId,
            ],
          })

        void queryClient
          .invalidateQueries({
            queryKey: [
              'conversations',
              user.id,
            ],
          })
      })
    },
    [
      selectedConversationId,
      user?.id,
      messagesQuery.data?.length,
    ],
  )

  useEffect(
    () => {
      if (!user?.id) {
        return
      }

      const channel =
        supabase
          .channel(
            `messages:${user.id}`,
          )
          .on(
            'postgres_changes',
            {
              event: 'INSERT',
              schema: 'public',
              table: 'messages',
            },
            payload => {
              const conversationId =
                typeof payload.new
                  ?.conversation_id
                  === 'string'
                  ? payload.new
                      .conversation_id
                  : null

              void queryClient
                .invalidateQueries({
                  queryKey: [
                    'conversations',
                    user.id,
                  ],
                })

              if (
                conversationId
                &&
                conversationId
                  === selectedConversationId
              ) {
                void queryClient
                  .invalidateQueries({
                    queryKey: [
                      'conversation-messages',
                      conversationId,
                    ],
                  })
              }
            },
          )
          .on(
            'postgres_changes',
            {
              event: 'INSERT',
              schema: 'public',
              table:
                'conversation_members',
              filter:
                `user_id=eq.${user.id}`,
            },
            () => {
              void queryClient
                .invalidateQueries({
                  queryKey: [
                    'conversations',
                    user.id,
                  ],
                })
            },
          )
          .on(
            'postgres_changes',
            {
              event: 'UPDATE',
              schema: 'public',
              table:
                'conversation_members',
            },
            payload => {
              const conversationId =
                typeof payload.new
                  ?.conversation_id
                  === 'string'
                  ? payload.new
                      .conversation_id
                  : null

              if (
                conversationId
                &&
                conversationId
                  === selectedConversationId
              ) {
                void queryClient
                  .invalidateQueries({
                    queryKey: [
                      'conversation-members',
                      conversationId,
                    ],
                  })
              }
            },
          )
          .subscribe()

      return () => {
        void supabase
          .removeChannel(
            channel,
          )
      }
    },
    [
      queryClient,
      selectedConversationId,
      user?.id,
    ],
  )

  useEffect(
    () => {
      if (
        !selectedConversationId
        || !user?.id
      ) {
        setOtherUserTyping(false)

        typingChannelRef.current =
          null

        return
      }

      const channel =
        supabase.channel(
          `typing:${selectedConversationId}`,
        )

      typingChannelRef.current =
        channel

      channel
        .on(
          'broadcast',
          {
            event: 'typing',
          },
          ({ payload }) => {
            if (
              payload?.user_id
                === user.id
            ) {
              return
            }

            setOtherUserTyping(
              payload?.typing
                === true,
            )
          },
        )
        .subscribe()

      return () => {
        if (
          typingTimeoutRef.current
          !== null
        ) {
          window.clearTimeout(
            typingTimeoutRef.current,
          )

          typingTimeoutRef.current =
            null
        }

        typingActiveRef.current =
          false

        typingChannelRef.current =
          null

        setOtherUserTyping(false)

        void supabase
          .removeChannel(
            channel,
          )
      }
    },
    [
      selectedConversationId,
      user?.id,
    ],
  )

  const broadcastTyping =
    (
      typing: boolean,
    ) => {
      if (
        !user?.id
        || !selectedConversationId
      ) {
        return
      }

      const channel =
        typingChannelRef.current

      if (!channel) {
        return
      }

      void channel.send({
        type: 'broadcast',
        event: 'typing',
        payload: {
          user_id:
            user.id,

          typing,
        },
      })
    }

  const handleDraftChange =
    (
      value: string,
    ) => {
      setDraft(value)

      const hasText =
        value.trim().length > 0

      if (
        hasText
        && !typingActiveRef.current
      ) {
        typingActiveRef.current =
          true

        broadcastTyping(
          true,
        )
      }

      if (
        typingTimeoutRef.current
        !== null
      ) {
        window.clearTimeout(
          typingTimeoutRef.current,
        )
      }

      typingTimeoutRef.current =
        window.setTimeout(
          () => {
            typingActiveRef.current =
              false

            broadcastTyping(
              false,
            )
          },
          1200,
        )

      if (!hasText) {
        typingActiveRef.current =
          false

        broadcastTyping(
          false,
        )
      }
    }

  const conversations =
    conversationsQuery.data
    ?? []

  const messages =
    messagesQuery.data
    ?? []

  const attachmentsByMessage =
    attachmentsQuery.data
    ?? new Map<
      string,
      MessageAttachment[]
    >()

  useEffect(
    () => {
      const thread =
        threadRef.current

      if (!thread) {
        return
      }

      window.requestAnimationFrame(
        () => {
          thread.scrollTo({
            top:
              thread.scrollHeight,

            behavior:
              'smooth',
          })
        },
      )
    },
    [
      selectedConversationId,
      messages.length,
      otherUserTyping,
    ],
  )

  useEffect(
    () => {
      setPendingFile(null)
      setMediaError(null)

      if (
        fileInputRef.current
      ) {
        fileInputRef.current.value =
          ''
      }
    },
    [
      selectedConversationId,
    ],
  )

  const selectedSummary =
    conversations.find(
      item =>
        item.conversation.id
        === selectedConversationId,
    )

  const otherProfile =
    otherProfileQuery.data
    ?? selectedSummary?.otherUser
    ?? null

  const otherName =
    otherProfile
      ?.display_name
    || 'JOIN Member'

  const selectConversation =
    (
      conversationId: string,
    ) => {
      setSearchParams({
        conversation:
          conversationId,
      })
    }

  const handleFileSelect =
    (
      file: File | null,
    ) => {
      if (!file) {
        return
      }

      try {
        validateMessageMediaFile(
          file,
        )

        setMediaError(null)
        setPendingFile(file)
      } catch (error) {
        setPendingFile(null)

        setMediaError(
          error instanceof Error
            ? error.message
            : 'This file cannot be attached.',
        )

        if (
          fileInputRef.current
        ) {
          fileInputRef.current.value =
            ''
        }
      }
    }

  const clearPendingFile =
    () => {
      setPendingFile(null)
      setMediaError(null)

      if (
        fileInputRef.current
      ) {
        fileInputRef.current.value =
          ''
      }
    }

  const handleSubmit =
    async (
      event:
        FormEvent<HTMLFormElement>,
    ) => {
      event.preventDefault()

      if (
        !user?.id
        || !selectedConversationId
        || sending
        || (
          !draft.trim()
          && !pendingFile
        )
      ) {
        return
      }

      const body =
        draft.trim()

      const messageBody =
        body
        || pendingFile?.name
        || 'Attachment'

      setSending(true)
      setMediaError(null)

      try {
        const sentMessage =
          await sendMessage(
            selectedConversationId,
            user.id,
            messageBody,
          )

        queryClient.setQueryData(
          [
            'conversation-messages',
            selectedConversationId,
          ],
          (
            current:
              import('../services/messageService')
                .MessageRow[]
              | undefined,
          ) => {
            const existing =
              current
              ?? []

            if (
              existing.some(
                message =>
                  message.id
                  === sentMessage.id,
              )
            ) {
              return existing
            }

            return [
              ...existing,
              sentMessage,
            ]
          },
        )

        if (pendingFile) {
          await uploadMessageAttachment({
            messageId:
              sentMessage.id,

            conversationId:
              selectedConversationId,

            uploaderId:
              user.id,

            file:
              pendingFile,
          })
        }

        setDraft('')
        clearPendingFile()

        typingActiveRef.current =
          false

        if (
          typingTimeoutRef.current
          !== null
        ) {
          window.clearTimeout(
            typingTimeoutRef.current,
          )

          typingTimeoutRef.current =
            null
        }

        broadcastTyping(
          false,
        )

        await Promise.all([
          pendingFile
            ? queryClient
                .invalidateQueries({
                  queryKey: [
                    'message-attachments',
                    selectedConversationId,
                  ],
                })
            : Promise.resolve(),

          queryClient
            .invalidateQueries({
              queryKey: [
                'conversations',
                user.id,
              ],
            }),
        ])
      } catch (error) {
        console.error(
          'Message send failed',
          error,
        )

        setMediaError(
          error instanceof Error
            ? error.message
            : 'Message could not be sent.',
        )
      } finally {
        setSending(false)
      }
    }

  return (
    <main className="messages-page">
      <button
        type="button"
        className="messages-back"
        onClick={() =>
          navigate('/explore')
        }
      >
        <ArrowLeft
          size={17}
        />

        Explore
      </button>

      <section className="messages-shell">
        <aside className="messages-list-pane">
          <header className="messages-list-header">
            <span>
              MESSAGES
            </span>

            <h1>
              Conversations
            </h1>
          </header>

          <div className="messages-conversation-list">
            {conversationsQuery.isLoading ? (
              <div className="messages-empty">
                Loading conversations…
              </div>
            ) : conversations.length > 0 ? (
              conversations.map(
                item => {
                  const name =
                    item.otherUser
                      ?.display_name
                    || item.conversation
                      .title
                    || 'JOIN Member'

                  const preview =
                    item.lastMessage
                      ?.body
                    || 'Start the conversation.'

                  const active =
                    item.conversation.id
                    === selectedConversationId

                  const timeValue =
                    item.lastMessage
                      ?.created_at
                    ?? item.conversation
                      .updated_at
                    ?? item.conversation
                      .created_at

                  return (
                    <button
                      key={
                        item.conversation.id
                      }
                      type="button"
                      className={[
                        'messages-conversation-row',
                        active
                          ? 'is-active'
                          : '',
                        item.isUnread
                          ? 'is-unread'
                          : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() =>
                        selectConversation(
                          item.conversation.id,
                        )
                      }
                    >
                      <div className="messages-avatar">
                        {item.otherUser
                          ?.avatar_url ? (
                          <img
                            src={
                              item.otherUser.avatar_url
                            }
                            alt=""
                          />
                        ) : (
                          <span>
                            {initials(
                              name,
                            )}
                          </span>
                        )}
                      </div>

                      <div className="messages-row-copy">
                        <div>
                          <strong>
                            {name}

                            {item.isUnread ? (
                              <span
                                className="messages-unread-dot"
                                aria-label="Unread"
                              />
                            ) : null}
                          </strong>

                          <time>
                            {formatConversationTime(
                              timeValue,
                            )}
                          </time>
                        </div>

                        <p>
                          {preview}
                        </p>
                      </div>
                    </button>
                  )
                },
              )
            ) : (
              <div className="messages-empty">
                <MessageCircle
                  size={25}
                />

                <strong>
                  No conversations yet
                </strong>

                <span>
                  Open a member profile
                  and start a message.
                </span>
              </div>
            )}
          </div>
        </aside>

        <section className="messages-thread-pane">
          {selectedConversationId ? (
            <>
              <header className="messages-thread-header">
                <button
                  type="button"
                  className="messages-thread-person"
                  disabled={
                    !otherMemberId
                  }
                  onClick={() => {
                    if (
                      otherMemberId
                    ) {
                      navigate(
                        `/users/${otherMemberId}`,
                      )
                    }
                  }}
                >
                  <div className="messages-avatar">
                    {otherProfile
                      ?.avatar_url ? (
                      <img
                        src={
                          otherProfile.avatar_url
                        }
                        alt=""
                      />
                    ) : (
                      <span>
                        {initials(
                          otherName,
                        )}
                      </span>
                    )}
                  </div>

                  <div>
                    <strong>
                      {otherName}
                    </strong>

                    <span
                      className={
                        otherUserTyping
                          ? 'is-typing'
                          : ''
                      }
                    >
                      {otherUserTyping
                        ? 'typing…'
                        : 'JOIN member'}
                    </span>
                  </div>
                </button>
              </header>

              <div
                className="messages-thread"
                ref={threadRef}
              >
                {messagesQuery.isLoading ? (
                  <div className="messages-thread-empty">
                    Loading messages…
                  </div>
                ) : messages.length > 0 ? (
                  messages.map(
                    (
                      message,
                      index,
                    ) => {
                      const mine =
                        message.sender_id
                        === user?.id

                      const lastOwnMessage =
                        mine
                        &&
                        !messages
                          .slice(
                            index + 1,
                          )
                          .some(
                            later =>
                              later.sender_id
                              === user?.id,
                          )

                      const read =
                        Boolean(
                          lastOwnMessage
                          &&
                          otherMember
                            ?.last_read_at
                          &&
                          new Date(
                            otherMember
                              .last_read_at,
                          ).getTime()
                            >=
                          new Date(
                            message.created_at,
                          ).getTime(),
                        )

                      return (
                        <div
                          key={
                            message.id
                          }
                          className={[
                            'messages-bubble-row',
                            mine
                              ? 'is-mine'
                              : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                        >
                          <div className="messages-bubble">
                            {message.body ? (
                              <p>
                                {message.body}
                              </p>
                            ) : null}

                            {(
                              attachmentsByMessage
                                .get(
                                  message.id,
                                )
                              ?? []
                            ).map(
                              attachment => (
                                <div
                                  key={
                                    attachment.id
                                  }
                                  className="messages-media"
                                >
                                  {attachment.media_type
                                    === 'image' ? (
                                    <a
                                      href={
                                        attachment.signedUrl
                                      }
                                      target="_blank"
                                      rel="noreferrer"
                                      className="messages-media-image-link"
                                    >
                                      <img
                                        src={
                                          attachment.signedUrl
                                        }
                                        alt={
                                          attachment.file_name
                                        }
                                        className="messages-media-image"
                                      />
                                    </a>
                                  ) : attachment.media_type
                                    === 'video' ? (
                                    <video
                                      src={
                                        attachment.signedUrl
                                      }
                                      controls
                                      preload="metadata"
                                      className="messages-media-video"
                                    />
                                  ) : (
                                    <a
                                      href={
                                        attachment.signedUrl
                                      }
                                      target="_blank"
                                      rel="noreferrer"
                                      className="messages-media-file"
                                    >
                                      <FileText
                                        size={18}
                                      />

                                      <span>
                                        {
                                          attachment.file_name
                                        }
                                      </span>
                                    </a>
                                  )}
                                </div>
                              ),
                            )}

                            <time>
                              {formatTime(
                                message.created_at,
                              )}
                            </time>

                            {read ? (
                              <span className="messages-read-receipt">
                                Read
                              </span>
                            ) : null}
                          </div>
                        </div>
                      )
                    },
                  )
                ) : (
                  <div className="messages-thread-empty">
                    <MessageCircle
                      size={30}
                    />

                    <strong>
                      Start the conversation
                    </strong>

                    <span>
                      Send {otherName} a message.
                    </span>
                  </div>
                )}
              </div>

              {otherUserTyping ? (
                <div className="messages-live-typing">
                  <div className="messages-typing-bubble">
                    <span />
                    <span />
                    <span />
                  </div>

                  <small>
                    {otherName} is typing
                  </small>
                </div>
              ) : null}

              <form
                className="messages-composer"
                onSubmit={
                  handleSubmit
                }
              >
                {pendingFile ? (
                  <div className="messages-attachment-preview">
                    <div className="messages-attachment-preview-icon">
                      {pendingFile.type
                        .startsWith(
                          'image/',
                        ) ? (
                        <Image
                          size={17}
                        />
                      ) : (
                        <FileText
                          size={17}
                        />
                      )}
                    </div>

                    <div className="messages-attachment-preview-copy">
                      <strong>
                        {pendingFile.name}
                      </strong>

                      <span>
                        {(
                          pendingFile.size
                          / 1024
                          / 1024
                        ).toFixed(1)} MB
                      </span>
                    </div>

                    <button
                      type="button"
                      className="messages-attachment-remove"
                      aria-label="Remove attachment"
                      onClick={
                        clearPendingFile
                      }
                    >
                      <X
                        size={15}
                      />
                    </button>
                  </div>
                ) : null}

                {mediaError ? (
                  <div
                    className="messages-media-error"
                    role="alert"
                  >
                    {mediaError}
                  </div>
                ) : null}

                <div className="messages-composer-row">
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="messages-file-input"
                    accept="image/*,video/*,audio/*,.pdf,.txt,.doc,.docx"
                    onChange={
                      event =>
                        handleFileSelect(
                          event.target
                            .files?.[0]
                          ?? null,
                        )
                    }
                  />

                  <button
                    type="button"
                    className="messages-attach-button"
                    aria-label="Attach photo, video, or file"
                    disabled={
                      sending
                    }
                    onClick={() =>
                      fileInputRef.current
                        ?.click()
                    }
                  >
                    <Paperclip
                      size={18}
                    />
                  </button>

                  <input
                    value={draft}
                    onChange={
                      event =>
                        handleDraftChange(
                          event.target.value,
                        )
                    }
                    placeholder={
                      `Message ${otherName}`
                    }
                    maxLength={2000}
                  />

                  <button
                    type="submit"
                    className="messages-send-button"
                    aria-label="Send message"
                    disabled={
                      sending
                      || (
                        !draft.trim()
                        && !pendingFile
                      )
                    }
                  >
                    <Send
                      size={17}
                    />
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="messages-thread-placeholder">
              <MessageCircle
                size={34}
              />

              <strong>
                Your messages
              </strong>

              <span>
                Select a conversation
                to start talking.
              </span>
            </div>
          )}
        </section>
      </section>
    </main>
  )
}
