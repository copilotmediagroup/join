import {
  supabase,
} from '../../../lib/supabase'

export type MessageProfile = {
  id: string
  display_name: string | null
  avatar_url: string | null
}

export type ConversationRow = {
  id: string
  created_by: string
  plan_id: string | null
  type: string
  title: string | null
  created_at: string
  updated_at: string
}

export type ConversationMemberRow = {
  conversation_id: string
  user_id: string
  joined_at: string
  last_read_at: string | null
}

export type MessageRow = {
  id: string
  conversation_id: string
  sender_id: string
  body: string
  created_at: string
}

export type ConversationSummary = {
  conversation: ConversationRow
  otherUser: MessageProfile | null
  lastMessage: MessageRow | null
  isUnread: boolean
}

async function getProfiles(
  userIds: string[],
): Promise<MessageProfile[]> {
  const uniqueIds =
    Array.from(
      new Set(
        userIds.filter(Boolean),
      ),
    )

  if (
    uniqueIds.length === 0
  ) {
    return []
  }

  const {
    data,
    error,
  } = await supabase
    .from('profiles')
    .select(`
      id,
      display_name,
      avatar_url
    `)
    .in(
      'id',
      uniqueIds,
    )

  if (error) {
    throw error
  }

  return (
    data
    ?? []
  ) as MessageProfile[]
}

export async function listConversations(
  userId: string,
): Promise<ConversationSummary[]> {
  const {
    data: memberships,
    error: membershipError,
  } = await supabase
    .from('conversation_members')
    .select(`
      conversation_id,
      user_id,
      joined_at,
      last_read_at
    `)
    .eq(
      'user_id',
      userId,
    )

  if (membershipError) {
    throw membershipError
  }

  const conversationIds =
    (
      memberships
      ?? []
    ).map(
      membership =>
        membership.conversation_id,
    )

  if (
    conversationIds.length === 0
  ) {
    return []
  }

  const [
    conversationResult,
    allMemberResult,
    messageResult,
  ] = await Promise.all([
    supabase
      .from('conversations')
      .select(`
        id,
        created_by,
        plan_id,
        type,
        title,
        created_at,
        updated_at
      `)
      .in(
        'id',
        conversationIds,
      ),

    supabase
      .from('conversation_members')
      .select(`
        conversation_id,
        user_id,
        joined_at,
        last_read_at
      `)
      .in(
        'conversation_id',
        conversationIds,
      ),

    supabase
      .from('messages')
      .select(`
        id,
        conversation_id,
        sender_id,
        body,
        created_at
      `)
      .in(
        'conversation_id',
        conversationIds,
      )
      .order(
        'created_at',
        {
          ascending: false,
        },
      ),
  ])

  if (conversationResult.error) {
    throw conversationResult.error
  }

  if (allMemberResult.error) {
    throw allMemberResult.error
  }

  if (messageResult.error) {
    throw messageResult.error
  }

  const conversations =
    (
      conversationResult.data
      ?? []
    ) as ConversationRow[]

  const allMembers =
    (
      allMemberResult.data
      ?? []
    ) as ConversationMemberRow[]

  const messages =
    (
      messageResult.data
      ?? []
    ) as MessageRow[]

  const otherUserIds =
    allMembers
      .filter(
        member =>
          member.user_id
          !== userId,
      )
      .map(
        member =>
          member.user_id,
      )

  const profiles =
    await getProfiles(
      otherUserIds,
    )

  const profileById =
    new Map(
      profiles.map(
        profile => [
          profile.id,
          profile,
        ],
      ),
    )

  return conversations
    .map(
      conversation => {
        const otherMember =
          allMembers.find(
            member =>
              member.conversation_id
                === conversation.id
              &&
              member.user_id
                !== userId,
          )

        const lastMessage =
          messages.find(
            message =>
              message.conversation_id
                === conversation.id,
          )
          ?? null

        const viewerMembership =
          allMembers.find(
            member =>
              member.conversation_id
                === conversation.id
              &&
              member.user_id
                === userId,
          )

        const isUnread =
          Boolean(
            lastMessage
            &&
            lastMessage.sender_id
              !== userId
            &&
            (
              !viewerMembership
                ?.last_read_at
              ||
              new Date(
                lastMessage.created_at,
              ).getTime()
                >
              new Date(
                viewerMembership.last_read_at,
              ).getTime()
            ),
          )

        return {
          conversation,

          otherUser:
            otherMember
              ? profileById.get(
                  otherMember.user_id,
                )
                ?? null
              : null,

          lastMessage,
          isUnread,
        }
      },
    )
    .sort(
      (
        left,
        right,
      ) => {
        const leftTime =
          new Date(
            left.lastMessage
              ?.created_at
            ?? left.conversation
              .updated_at
            ?? left.conversation
              .created_at,
          ).getTime()

        const rightTime =
          new Date(
            right.lastMessage
              ?.created_at
            ?? right.conversation
              .updated_at
            ?? right.conversation
              .created_at,
          ).getTime()

        return (
          rightTime
          - leftTime
        )
      },
    )
}

export async function getConversationMessages(
  conversationId: string,
): Promise<MessageRow[]> {
  const {
    data,
    error,
  } = await supabase
    .from('messages')
    .select(`
      id,
      conversation_id,
      sender_id,
      body,
      created_at
    `)
    .eq(
      'conversation_id',
      conversationId,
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

  return (
    data
    ?? []
  ) as MessageRow[]
}

export async function getConversationMembers(
  conversationId: string,
): Promise<
  ConversationMemberRow[]
> {
  const {
    data,
    error,
  } = await supabase
    .from('conversation_members')
    .select(`
      conversation_id,
      user_id,
      joined_at,
      last_read_at
    `)
    .eq(
      'conversation_id',
      conversationId,
    )

  if (error) {
    throw error
  }

  return (
    data
    ?? []
  ) as ConversationMemberRow[]
}

export async function findDirectConversation(
  viewerId: string,
  otherUserId: string,
): Promise<string | null> {
  const {
    data: viewerMemberships,
    error,
  } = await supabase
    .from('conversation_members')
    .select(`
      conversation_id,
      user_id
    `)
    .eq(
      'user_id',
      viewerId,
    )

  if (error) {
    throw error
  }

  const ids =
    (
      viewerMemberships
      ?? []
    ).map(
      row =>
        row.conversation_id,
    )

  if (
    ids.length === 0
  ) {
    return null
  }

  const {
    data: conversations,
    error: conversationError,
  } = await supabase
    .from('conversations')
    .select(`
      id,
      type
    `)
    .in(
      'id',
      ids,
    )
    .eq(
      'type',
      'direct',
    )

  if (conversationError) {
    throw conversationError
  }

  const directIds =
    (
      conversations
      ?? []
    ).map(
      conversation =>
        conversation.id,
    )

  if (
    directIds.length === 0
  ) {
    return null
  }

  const {
    data: memberships,
    error: memberError,
  } = await supabase
    .from('conversation_members')
    .select(`
      conversation_id,
      user_id
    `)
    .in(
      'conversation_id',
      directIds,
    )

  if (memberError) {
    throw memberError
  }

  const grouped =
    new Map<
      string,
      Set<string>
    >()

  for (
    const member
    of memberships
    ?? []
  ) {
    const users =
      grouped.get(
        member.conversation_id,
      )
      ?? new Set<string>()

    users.add(
      member.user_id,
    )

    grouped.set(
      member.conversation_id,
      users,
    )
  }

  for (
    const [
      conversationId,
      users,
    ]
    of grouped
  ) {
    if (
      users.size === 2
      &&
      users.has(
        viewerId,
      )
      &&
      users.has(
        otherUserId,
      )
    ) {
      return conversationId
    }
  }

  return null
}

export async function createDirectConversation(
  viewerId: string,
  otherUserId: string,
): Promise<string> {
  if (
    viewerId === otherUserId
  ) {
    throw new Error(
      'You cannot message yourself.',
    )
  }

  const {
    data,
    error,
  } = await supabase.rpc(
    'start_direct_conversation',
    {
      target_user_id:
        otherUserId,
    },
  )

  if (error) {
    throw error
  }

  if (!data) {
    throw new Error(
      'Conversation could not be created.',
    )
  }

  return data as string
}

export async function sendMessage(
  conversationId: string,
  senderId: string,
  body: string,
): Promise<MessageRow> {
  const trimmed =
    body.trim()

  if (!trimmed) {
    throw new Error(
      'Message body cannot be empty.',
    )
  }

  const {
    data,
    error,
  } = await supabase
    .from('messages')
    .insert({
      conversation_id:
        conversationId,

      sender_id:
        senderId,

      body:
        trimmed,
    })
    .select(`
      id,
      conversation_id,
      sender_id,
      body,
      created_at
    `)
    .single()

  if (error) {
    throw error
  }

  return data as MessageRow
}

export async function markConversationRead(
  conversationId: string,
  userId: string,
): Promise<void> {
  const {
    error,
  } = await supabase
    .from('conversation_members')
    .update({
      last_read_at:
        new Date().toISOString(),
    })
    .eq(
      'conversation_id',
      conversationId,
    )
    .eq(
      'user_id',
      userId,
    )

  if (error) {
    throw error
  }
}
