import type { Session, User } from '@supabase/supabase-js'

export type AuthState = {
  session: Session | null
  user: User | null
  loading: boolean
}

export type SignUpInput = {
  email: string
  password: string
  displayName: string
  city: string
  state: string
  country: string
}

export type SignInInput = {
  email: string
  password: string
}
