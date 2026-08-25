import {
  supabase,
} from '../../../lib/supabase'

export type FollowState = {
  isFollowing: boolean
  followerCount: number
  followingCount: number
}

export async function getFollowState(
  viewerId: string,
  profileUserId: string,
): Promise<FollowState> {
  const [
    followingRelation,
    followerCountResult,
    followingCountResult,
  ] = await Promise.all([
    supabase
      .from('follows')
      .select(`
        follower_id,
        following_id
      `)
      .eq(
        'follower_id',
        viewerId,
      )
      .eq(
        'following_id',
        profileUserId,
      )
      .maybeSingle(),

    supabase
      .from('follows')
      .select(
        'follower_id',
        {
          count: 'exact',
          head: true,
        },
      )
      .eq(
        'following_id',
        profileUserId,
      ),

    supabase
      .from('follows')
      .select(
        'following_id',
        {
          count: 'exact',
          head: true,
        },
      )
      .eq(
        'follower_id',
        profileUserId,
      ),
  ])

  if (
    followingRelation.error
  ) {
    throw followingRelation.error
  }

  if (
    followerCountResult.error
  ) {
    throw followerCountResult.error
  }

  if (
    followingCountResult.error
  ) {
    throw followingCountResult.error
  }

  return {
    isFollowing:
      Boolean(
        followingRelation.data,
      ),

    followerCount:
      followerCountResult.count
      ?? 0,

    followingCount:
      followingCountResult.count
      ?? 0,
  }
}

export async function followUser(
  followerId: string,
  followingId: string,
): Promise<void> {
  if (
    followerId === followingId
  ) {
    throw new Error(
      'You cannot follow yourself.',
    )
  }

  const {
    error,
  } = await supabase
    .from('follows')
    .insert({
      follower_id:
        followerId,

      following_id:
        followingId,
    })

  if (
    error
    &&
    error.code !== '23505'
  ) {
    throw error
  }
}

export async function unfollowUser(
  followerId: string,
  followingId: string,
): Promise<void> {
  const {
    error,
  } = await supabase
    .from('follows')
    .delete()
    .eq(
      'follower_id',
      followerId,
    )
    .eq(
      'following_id',
      followingId,
    )

  if (error) {
    throw error
  }
}
