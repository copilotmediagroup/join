export type AdminRole =
  | 'user'
  | 'moderator'
  | 'support'
  | 'admin'
  | 'super_admin'

export type AdminOverview = {
  total_users: number
  new_users_7d: number
  active_plans: number
  plans_created_7d: number
  active_groups: number
  open_reports: number
  open_support_cases: number
  active_pro_subscriptions: number
}

export type UserGrowthPoint = {
  day: string
  new_users: number
  cumulative_users: number
}

export type PlanStatusPoint = {
  status: string
  total: number
}

export type RecentActivity = {
  activity_type: string
  entity_id: string
  title: string
  detail: string | null
  created_at: string
}

export type RecentPlan = {
  plan_id: string
  title: string
  creator_id: string
  creator_name: string
  city: string | null
  state: string | null
  joined_count: number
  max_attendees: number | null
  status: string
  created_at: string
}
