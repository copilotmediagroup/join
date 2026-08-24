import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import type {
  AuthError,
  Session,
  User,
} from '@supabase/supabase-js'

import { supabase } from '../../lib/supabase'
import type {
  SignInInput,
  SignUpInput,
} from './auth.types'

type AuthContextValue = {
  session: Session | null
  user: User | null
  loading: boolean

  signUp: (
    input: SignUpInput,
  ) => Promise<{
    error: AuthError | null
    requiresEmailConfirmation: boolean
    createdUser: User | null
    createdSession: Session | null
  }>

  signIn: (
    input: SignInInput,
  ) => Promise<{
    error: AuthError | null
  }>

  signOut: () => Promise<{
    error: AuthError | null
  }>
}

export const AuthContext =
  createContext<AuthContextValue | null>(null)

type Props = {
  children: ReactNode
}

export function AuthProvider({
  children,
}: Props) {
  const [session, setSession] =
    useState<Session | null>(null)

  const [loading, setLoading] =
    useState(true)

  useEffect(() => {
    let mounted = true

    const loadSession = async () => {
      const {
        data,
      } = await supabase.auth.getSession()

      if (!mounted) {
        return
      }

      setSession(data.session)
      setLoading(false)
    }

    void loadSession()

    const {
      data: {
        subscription,
      },
    } =
      supabase.auth.onAuthStateChange(
        (_event, nextSession) => {
          if (!mounted) {
            return
          }

          setSession(nextSession)
          setLoading(false)
        },
      )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const signUp = useCallback(
    async ({
      email,
      password,
      displayName,
      city,
      state,
      country,
    }: SignUpInput) => {
      const {
        data,
        error,
      } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            display_name:
              displayName.trim(),
            city: city.trim(),
            state: state.trim(),
            country: country.trim(),
          },
        },
      })

      return {
        error,
        requiresEmailConfirmation:
          !error &&
          data.user !== null &&
          data.session === null,
        createdUser:
          data.user,
        createdSession:
          data.session,
      }
    },
    [],
  )

  const signIn = useCallback(
    async ({
      email,
      password,
    }: SignInInput) => {
      const {
        error,
      } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })

      return {
        error,
      }
    },
    [],
  )

  const signOut = useCallback(
    async () => {
      const {
        error,
      } = await supabase.auth.signOut()

      return {
        error,
      }
    },
    [],
  )

  const value =
    useMemo<AuthContextValue>(
      () => ({
        session,
        user: session?.user ?? null,
        loading,
        signUp,
        signIn,
        signOut,
      }),
      [
        session,
        loading,
        signUp,
        signIn,
        signOut,
      ],
    )

  return (
    <AuthContext.Provider
      value={value}
    >
      {children}
    </AuthContext.Provider>
  )
}
