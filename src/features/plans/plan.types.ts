export type PlanCategory = {
  id: number
  slug: string
  name: string
  icon: string
  sort_order: number
}

export type CreatePlanInput = {
  creator_id: string
  category_id: number
  title: string
  description: string | null
  cover_image_url: string | null
  starts_at: string
  ends_at: string | null
  venue_name: string | null
  address_line_1: string | null
  city: string
  state: string
  country: string
  latitude: number | null
  longitude: number | null
  max_attendees: number | null
  price_cents: number
  minimum_age: number | null
  allow_guests: boolean
  approval_required: boolean
  comments_enabled: boolean
  visibility: 'public'
  status: 'published'
}

export type TimelinePlan = {
  id: string
  creator_id: string
  category_id: number | null
  title: string
  description: string | null
  cover_image_url: string | null
  starts_at: string
  ends_at: string | null
  venue_name: string | null
  city: string
  state: string
  latitude: number | null
  longitude: number | null
  max_attendees: number | null
  price_cents: number
  joined_count: number
  status: string
  created_at: string
  approval_required: boolean
}

export type PlanMembershipStatus =
  | 'requested'
  | 'joined'
  | 'interested'
  | 'declined'
  | 'removed'
  | 'cancelled'

export type PlanMemberRole =
  | 'creator'
  | 'cohost'
  | 'member'

export type PlanMemberAvatar = {
  user_id: string
  role: PlanMemberRole
  status: PlanMembershipStatus
  display_name: string
  avatar_url: string | null
}

export type PlanCardSocialState = {
  members: PlanMemberAvatar[]
  currentMembership: {
    role: PlanMemberRole
    status: PlanMembershipStatus
  } | null
}

export type PlanDetail =
  TimelinePlan & {
    address_line_1: string | null
    country: string
    minimum_age: number | null
    allow_guests: boolean
    comments_enabled: boolean
  }
