import {
  supabase,
} from '../../../lib/supabase'

export type NearbyPerson = {
  id: string
  display_name: string | null
  avatar_url: string | null
  city: string
  state: string
}

export async function getPeopleNearby(
  viewerId: string,
  city: string,
  state: string,
): Promise<NearbyPerson[]> {
  const normalizedCity =
    city.trim()

  const normalizedState =
    state
      .trim()
      .toUpperCase()

  if (
    !viewerId
    || !normalizedCity
    || !normalizedState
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
      avatar_url,
      city,
      state
    `)
    .eq(
      'city',
      normalizedCity,
    )
    .eq(
      'state',
      normalizedState,
    )
    .neq(
      'id',
      viewerId,
    )
    .order(
      'display_name',
      {
        ascending: true,
      },
    )
    .limit(30)

  if (error) {
    throw error
  }

  return (
    data
    ?? []
  ) as NearbyPerson[]
}


export async function getNearbyFollowingIds(
  viewerId: string,
  personIds: string[],
): Promise<string[]> {
  if (
    !viewerId
    || personIds.length === 0
  ) {
    return []
  }

  const {
    data,
    error,
  } = await supabase
    .from('follows')
    .select(`
      following_id
    `)
    .eq(
      'follower_id',
      viewerId,
    )
    .in(
      'following_id',
      personIds,
    )

  if (error) {
    throw error
  }

  return (
    data
    ?? []
  ).map(
    row =>
      String(
        row.following_id,
      ),
  )
}

export async function connectNearbyPerson(
  viewerId: string,
  personId: string,
): Promise<void> {
  if (
    !viewerId
    || !personId
    || viewerId === personId
  ) {
    return
  }

  const {
    error,
  } = await supabase
    .from('follows')
    .insert({
      follower_id:
        viewerId,

      following_id:
        personId,
    })

  if (
    error
    &&
    error.code !== '23505'
  ) {
    throw error
  }
}

export async function disconnectNearbyPerson(
  viewerId: string,
  personId: string,
): Promise<void> {
  if (
    !viewerId
    || !personId
  ) {
    return
  }

  const {
    error,
  } = await supabase
    .from('follows')
    .delete()
    .eq(
      'follower_id',
      viewerId,
    )
    .eq(
      'following_id',
      personId,
    )

  if (error) {
    throw error
  }
}
