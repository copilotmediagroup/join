import {
  supabase,
} from '../../../lib/supabase'

import type {
  CreatePlanInput,
  PlanCategory,
} from '../plan.types'

export async function getPlanCategories():
Promise<PlanCategory[]> {
  const {
    data,
    error,
  } = await supabase
    .from('categories')
    .select(
      'id,slug,name,icon,sort_order',
    )
    .eq(
      'is_active',
      true,
    )
    .order(
      'sort_order',
      {
        ascending: true,
      },
    )

  if (error) {
    throw error
  }

  return (
    data ?? []
  ) as PlanCategory[]
}

export async function createPlan(
  input: CreatePlanInput,
) {
  const {
    data,
    error,
  } = await supabase
    .from('plans')
    .insert(input)
    .select(
      'id,title,city,state,status,created_at',
    )
    .single()

  if (error) {
    throw error
  }

  return data
}

export async function getCityTimelinePlans(
  city: string,
  state: string,
): Promise<
  import('../plan.types').TimelinePlan[]
> {
  const {
    data,
    error,
  } = await supabase
    .from('plans')
    .select(`
      id,
      creator_id,
      category_id,
      title,
      description,
      cover_image_url,
      starts_at,
      ends_at,
      venue_name,
      city,
      state,
      latitude,
      longitude,
      max_attendees,
      price_cents,
      joined_count,
      approval_required,
      status,
      created_at
    `)
    .eq(
      'city',
      city,
    )
    .eq(
      'state',
      state,
    )
    .in(
      'status',
      [
        'published',
        'live',
      ],
    )
    .gte(
      'starts_at',
      new Date(
        Date.now()
        - 4 * 60 * 60 * 1000,
      ).toISOString(),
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
    data ?? []
  ) as import('../plan.types').TimelinePlan[]
}

export async function getOwnedPlans(
  userId: string,
): Promise<
  import('../plan.types').TimelinePlan[]
> {
  const {
    data,
    error,
  } = await supabase
    .from('plans')
    .select(`
      id,
      creator_id,
      category_id,
      title,
      description,
      cover_image_url,
      starts_at,
      ends_at,
      venue_name,
      city,
      state,
      latitude,
      longitude,
      max_attendees,
      price_cents,
      joined_count,
      status,
      created_at
    `)
    .eq(
      'creator_id',
      userId,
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
    data ?? []
  ) as import('../plan.types').TimelinePlan[]
}


export async function getOwnedPlan(
  planId: string,
  userId: string,
) {
  const {
    data,
    error,
  } = await supabase
    .from('plans')
    .select(`
      id,
      creator_id,
      category_id,
      title,
      cover_image_url,
      description,
      starts_at,
      ends_at,
      venue_name,
      address_line_1,
      city,
      state,
      latitude,
      longitude,
      max_attendees,
      price_cents,
      minimum_age,
      allow_guests,
      approval_required,
      comments_enabled,
      status
    `)
    .eq(
      'id',
      planId,
    )
    .eq(
      'creator_id',
      userId,
    )
    .single()

  if (error) {
    throw error
  }

  return data
}


export async function updateOwnedPlan(
  planId: string,
  userId: string,
  updates: {
    category_id: number
    title: string
    description: string | null
    cover_image_url: string | null
    starts_at: string
    venue_name: string | null
    address_line_1: string | null
    max_attendees: number | null
    price_cents: number
    minimum_age: number | null
    allow_guests: boolean
    approval_required: boolean
    comments_enabled: boolean
  },
) {
  const {
    data,
    error,
  } = await supabase
    .from('plans')
    .update(updates)
    .eq(
      'id',
      planId,
    )
    .eq(
      'creator_id',
      userId,
    )
    .select(
      'id,title,city,state,status,updated_at',
    )
    .single()

  if (error) {
    throw error
  }

  return data
}


export async function cancelOwnedPlan(
  planId: string,
  userId: string,
) {
  const {
    error,
  } = await supabase
    .from('plans')
    .update({
      status: 'cancelled',
    })
    .eq(
      'id',
      planId,
    )
    .eq(
      'creator_id',
      userId,
    )

  if (error) {
    throw error
  }
}


export async function deleteOwnedPlan(
  planId: string,
  userId: string,
) {
  const {
    error,
  } = await supabase
    .from('plans')
    .delete()
    .eq(
      'id',
      planId,
    )
    .eq(
      'creator_id',
      userId,
    )

  if (error) {
    throw error
  }
}

export async function getPlanDetail(
  planId: string,
): Promise<
  import('../plan.types').PlanDetail
> {
  const {
    data,
    error,
  } = await supabase
    .from('plans')
    .select(`
      id,
      creator_id,
      category_id,
      title,
      description,
      cover_image_url,
      starts_at,
      ends_at,
      venue_name,
      address_line_1,
      city,
      state,
      country,
      latitude,
      longitude,
      max_attendees,
      price_cents,
      minimum_age,
      allow_guests,
      approval_required,
      comments_enabled,
      joined_count,
      status,
      created_at
    `)
    .eq(
      'id',
      planId,
    )
    .single()

  if (error) {
    throw error
  }

  return data as
    import('../plan.types').PlanDetail
}
