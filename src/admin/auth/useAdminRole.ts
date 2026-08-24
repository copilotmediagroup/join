import {
  useEffect,
  useState,
} from 'react'

import { supabase } from '../../lib/supabase'
import { useAuth } from '../../features/auth/useAuth'
import type { AdminRole } from '../admin.types'

type AdminRoleState = {
  role: AdminRole | null
  loading: boolean
  error: string | null
  isStaff: boolean
  isAdmin: boolean
  isSuperAdmin: boolean
}

export function useAdminRole(): AdminRoleState {
  const {
    user,
    loading: authLoading,
  } = useAuth()

  const [
    role,
    setRole,
  ] = useState<AdminRole | null>(null)

  const [
    loading,
    setLoading,
  ] = useState(true)

  const [
    error,
    setError,
  ] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    const loadRole = async () => {
      if (authLoading) {
        return
      }

      if (!user) {
        if (!cancelled) {
          setRole(null)
          setLoading(false)
        }

        return
      }

      setLoading(true)
      setError(null)

      const {
        data,
        error: roleError,
      } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .maybeSingle()

      if (cancelled) {
        return
      }

      if (roleError) {
        setError(roleError.message)
        setRole(null)
        setLoading(false)
        return
      }

      setRole(
        (data?.role ?? 'user') as AdminRole,
      )

      setLoading(false)
    }

    void loadRole()

    return () => {
      cancelled = true
    }
  }, [
    authLoading,
    user,
  ])

  const isStaff =
    role === 'moderator'
    || role === 'support'
    || role === 'admin'
    || role === 'super_admin'

  const isAdmin =
    role === 'admin'
    || role === 'super_admin'

  return {
    role,
    loading:
      authLoading || loading,
    error,
    isStaff,
    isAdmin,
    isSuperAdmin:
      role === 'super_admin',
  }
}
