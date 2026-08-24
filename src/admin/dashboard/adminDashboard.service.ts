import { supabase } from '../../lib/supabase'

import type {
  AdminOverview,
  PlanStatusPoint,
  RecentActivity,
  RecentPlan,
  UserGrowthPoint,
} from '../admin.types'

export async function getAdminOverview():
Promise<AdminOverview> {
  const {
    data,
    error,
  } = await supabase.rpc(
    'admin_dashboard_overview',
  )

  if (error) {
    throw error
  }

  const row =
    Array.isArray(data)
      ? data[0]
      : data

  if (!row) {
    throw new Error(
      'Admin overview returned no data.',
    )
  }

  return row as AdminOverview
}

export async function getUserGrowth():
Promise<UserGrowthPoint[]> {
  const {
    data,
    error,
  } = await supabase.rpc(
    'admin_user_growth',
    {
      days_back: 30,
    },
  )

  if (error) {
    throw error
  }

  return (
    data ?? []
  ) as UserGrowthPoint[]
}

export async function getPlanStatusOverview():
Promise<PlanStatusPoint[]> {
  const {
    data,
    error,
  } = await supabase.rpc(
    'admin_plan_status_overview',
  )

  if (error) {
    throw error
  }

  return (
    data ?? []
  ) as PlanStatusPoint[]
}

export async function getRecentActivity():
Promise<RecentActivity[]> {
  const {
    data,
    error,
  } = await supabase.rpc(
    'admin_recent_activity',
    {
      result_limit: 8,
    },
  )

  if (error) {
    throw error
  }

  return (
    data ?? []
  ) as RecentActivity[]
}

export async function getRecentPlans():
Promise<RecentPlan[]> {
  const {
    data,
    error,
  } = await supabase.rpc(
    'admin_recent_plans',
    {
      result_limit: 6,
    },
  )

  if (error) {
    throw error
  }

  return (
    data ?? []
  ) as RecentPlan[]
}
