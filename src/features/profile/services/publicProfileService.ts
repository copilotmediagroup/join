import {
  supabase,
} from '../../../lib/supabase'

export type PublicProfile = {
  id: string
  display_name: string | null
  avatar_url: string | null
}

export type PublicProfilePlan = {
  id: string
  title: string
  cover_image_url: string | null
  starts_at: string
  venue_name: string | null
  city: string
  state: string
  joined_count: number
}

export async function getPublicProfile(
  userId: string,
): Promise<PublicProfile> {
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
    .eq(
      'id',
      userId,
    )
    .single()

  if (error) {
    throw error
  }

  return data as PublicProfile
}

export async function getPublicProfilePlans(
  userId: string,
): Promise<PublicProfilePlan[]> {
  const {
    data,
    error,
  } = await supabase
    .from('plans')
    .select(`
      id,
      title,
      cover_image_url,
      starts_at,
      venue_name,
      city,
      state,
      joined_count
    `)
    .eq(
      'creator_id',
      userId,
    )
    .eq(
      'status',
      'published',
    )
    .order(
      'starts_at',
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
  ) as PublicProfilePlan[]
}
