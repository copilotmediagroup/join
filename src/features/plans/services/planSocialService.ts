import {
  supabase,
} from '../../../lib/supabase'

import type {
  PlanCardSocialState,
  PlanMemberAvatar,
  PlanMemberRole,
  PlanMembershipStatus,
} from '../plan.types'

type MembershipRow = {
  user_id: string
  role: PlanMemberRole
  status: PlanMembershipStatus
  joined_at: string | null
}

type ProfileRow = {
  id: string
  display_name: string | null
  avatar_url: string | null
}

export async function getPlanCardSocialState(
  planId: string,
  currentUserId?: string,
): Promise<PlanCardSocialState> {
  const {
    data: membershipRows,
    error: membershipError,
  } = await supabase
    .from('plan_members')
    .select(
      'user_id,role,status,joined_at',
    )
    .eq(
      'plan_id',
      planId,
    )
    .eq(
      'status',
      'joined',
    )
    .order(
      'joined_at',
      {
        ascending: true,
      },
    )

  if (membershipError) {
    throw membershipError
  }

  const joinedMemberships =
    (
      membershipRows
      ?? []
    ) as MembershipRow[]

  const joinedIds =
    joinedMemberships.map(
      (member) =>
        member.user_id,
    )

  let profileRows:
    ProfileRow[] = []

  if (
    joinedIds.length > 0
  ) {
    const {
      data,
      error,
    } = await supabase
      .from('profiles')
      .select(
        'id,display_name,avatar_url',
      )
      .in(
        'id',
        joinedIds,
      )

    if (error) {
      throw error
    }

    profileRows =
      (
        data
        ?? []
      ) as ProfileRow[]
  }

  const profileMap =
    new Map(
      profileRows.map(
        (profile) => [
          profile.id,
          profile,
        ],
      ),
    )

  const members:
    PlanMemberAvatar[] =
      joinedMemberships
        .map(
          (membership) => {
            const profile =
              profileMap.get(
                membership.user_id,
              )

            return {
              user_id:
                membership.user_id,

              role:
                membership.role,

              status:
                membership.status,

              display_name:
                profile?.display_name
                ?? 'JOIN Member',

              avatar_url:
                profile?.avatar_url
                ?? null,
            }
          },
        )
        .sort(
          (
            left,
            right,
          ) => {
            if (
              left.role
              === 'creator'
            ) {
              return -1
            }

            if (
              right.role
              === 'creator'
            ) {
              return 1
            }

            if (
              left.role
              === 'cohost'
            ) {
              return -1
            }

            if (
              right.role
              === 'cohost'
            ) {
              return 1
            }

            return 0
          },
        )

  let currentMembership:
    PlanCardSocialState[
      'currentMembership'
    ] = null

  if (currentUserId) {
    const {
      data,
      error,
    } = await supabase
      .from('plan_members')
      .select(
        'role,status',
      )
      .eq(
        'plan_id',
        planId,
      )
      .eq(
        'user_id',
        currentUserId,
      )
      .maybeSingle()

    if (error) {
      throw error
    }

    if (data) {
      currentMembership = {
        role:
          data.role as PlanMemberRole,

        status:
          data.status as PlanMembershipStatus,
      }
    }
  }

  return {
    members,
    currentMembership,
  }
}


export async function joinPlan(
  planId: string,
  userId: string,
  approvalRequired: boolean,
) {
  const status:
    PlanMembershipStatus =
      approvalRequired
        ? 'requested'
        : 'joined'

  const {
    error,
  } = await supabase
    .from('plan_members')
    .upsert(
      {
        plan_id:
          planId,

        user_id:
          userId,

        role:
          'member',

        status,
      },
      {
        onConflict:
          'plan_id,user_id',
      },
    )

  if (error) {
    throw error
  }

  return status
}


export async function leavePlan(
  planId: string,
  userId: string,
) {
  const {
    error,
  } = await supabase
    .from('plan_members')
    .update({
      status:
        'cancelled',
    })
    .eq(
      'plan_id',
      planId,
    )
    .eq(
      'user_id',
      userId,
    )
    .eq(
      'role',
      'member',
    )

  if (error) {
    throw error
  }
}
