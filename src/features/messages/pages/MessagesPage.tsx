import {
  ArrowLeft,
  MessageCircle,
  Send,
} from 'lucide-react'

import {
  FormEvent,
  useEffect,
  useMemo,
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
  getConversationMembers,
  getConversationMessages,
  listConversations,
  markConversationRead,
  sendMessage,
} from '../services/messageService'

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

  const otherMemberId =
    useMemo(
      () =>
        membersQuery.data
          ?.find(
            member =>
              member.user_id
              !== user?.id,
          )
          ?.user_id
        ?? null,
      [
        membersQuery.data,
        user?.id,
      ],
    )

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
      )
    },
    [
      selectedConversationId,
      user?.id,
      messagesQuery.data?.length,
    ],
  )

  const conversations =
    conversationsQuery.data
    ?? []

  const messages =
    messagesQuery.data
    ?? []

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

  const handleSubmit =
    async (
      event:
        FormEvent<HTMLFormElement>,
    ) => {
      event.preventDefault()

      if (
        !user?.id
        || !selectedConversationId
        || !draft.trim()
        || sending
      ) {
        return
      }

      const body =
        draft.trim()

      setSending(true)

      try {
        await sendMessage(
          selectedConversationId,
          user.id,
          body,
        )

        setDraft('')

        await Promise.all([
          queryClient
            .invalidateQueries({
              queryKey: [
                'conversation-messages',
                selectedConversationId,
              ],
            }),

          queryClient
            .invalidateQueries({
              queryKey: [
                'conversations',
                user.id,
              ],
            }),
        ])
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

                    <span>
                      JOIN member
                    </span>
                  </div>
                </button>
              </header>

              <div className="messages-thread">
                {messagesQuery.isLoading ? (
                  <div className="messages-thread-empty">
                    Loading messages…
                  </div>
                ) : messages.length > 0 ? (
                  messages.map(
                    message => {
                      const mine =
                        message.sender_id
                        === user?.id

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
                            <p>
                              {message.body}
                            </p>

                            <time>
                              {formatTime(
                                message.created_at,
                              )}
                            </time>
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

              <form
                className="messages-composer"
                onSubmit={
                  handleSubmit
                }
              >
                <input
                  value={draft}
                  onChange={
                    event =>
                      setDraft(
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
                  aria-label="Send message"
                  disabled={
                    sending
                    || !draft.trim()
                  }
                >
                  <Send
                    size={17}
                  />
                </button>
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
