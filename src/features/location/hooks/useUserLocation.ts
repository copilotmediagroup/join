import {
  useCallback,
  useEffect,
  useState,
} from 'react'
import {
  supabase,
} from '../../../lib/supabase'
import {
  useAuth,
} from '../../auth/useAuth'
import type {
  CityOption,
  UserLocation,
} from '../types/location.types'

const publicFallbackLocation:
UserLocation = {
  city: 'Tampa',
  state: 'FL',
  country: 'USA',
}

function locationFromMetadata(
  metadata:
    Record<string, unknown>
    | undefined,
): UserLocation | null {
  const city =
    typeof metadata?.city ===
    'string'
      ? metadata.city.trim()
      : ''

  const state =
    typeof metadata?.state ===
    'string'
      ? metadata.state.trim()
      : ''

  const country =
    typeof metadata?.country ===
    'string'
      ? metadata.country.trim()
      : ''

  if (
    !city
    || !state
  ) {
    return null
  }

  return {
    city,
    state,
    country:
      country || 'USA',
  }
}

export function useUserLocation() {
  const {
    user,
  } = useAuth()

  const [
    location,
    setLocation,
  ] =
    useState<UserLocation>(
      publicFallbackLocation,
    )

  const [
    loading,
    setLoading,
  ] = useState(true)

  const [
    saving,
    setSaving,
  ] = useState(false)

  useEffect(() => {
    let cancelled = false

    const loadLocation =
      async () => {
        if (!user) {
          const stored =
            window.localStorage
              .getItem(
                'join-location',
              )

          if (stored) {
            try {
              const parsed =
                JSON.parse(
                  stored,
                ) as UserLocation

              if (!cancelled) {
                setLocation(
                  parsed,
                )
              }
            } catch {
              // Ignore invalid old local data.
            }
          }

          if (!cancelled) {
            setLoading(false)
          }

          return
        }

        /*
         * Signup city lives in auth metadata.
         * Use it immediately so a new Atlanta
         * member never visually falls into Tampa.
         */
        const metadataLocation =
          locationFromMetadata(
            user.user_metadata,
          )

        if (
          metadataLocation
          && !cancelled
        ) {
          setLocation(
            metadataLocation,
          )

          window.localStorage
            .setItem(
              'join-location',
              JSON.stringify(
                metadataLocation,
              ),
            )
        }

        const {
          data,
          error,
        } = await supabase
          .from('profiles')
          .select(
            'city,state,country',
          )
          .eq(
            'id',
            user.id,
          )
          .maybeSingle()

        if (cancelled) {
          return
        }

        const profileLocation:
          UserLocation | null =
          !error
          && data?.city
          && data?.state
            ? {
                city:
                  data.city,
                state:
                  data.state,
                country:
                  data.country
                  || 'USA',
              }
            : null

        /*
         * Auth metadata is authoritative
         * when signup supplied a city.
         *
         * Synchronize the profile row so
         * every JOIN feature sees the same
         * home city.
         */
        if (metadataLocation) {
          const profileNeedsSync =
            !profileLocation
            || profileLocation.city
              !== metadataLocation.city
            || profileLocation.state
              !== metadataLocation.state
            || profileLocation.country
              !== metadataLocation.country

          if (profileNeedsSync) {
            const {
              error:
                profileSyncError,
            } =
              await supabase
                .from('profiles')
                .update({
                  city:
                    metadataLocation.city,
                  state:
                    metadataLocation.state,
                  country:
                    metadataLocation.country,
                })
                .eq(
                  'id',
                  user.id,
                )

            if (
              profileSyncError
            ) {
              console.warn(
                'JOIN could not synchronize home city:',
                profileSyncError.message,
              )
            }
          }

          if (!cancelled) {
            setLocation(
              metadataLocation,
            )
            setLoading(false)
          }

          return
        }

        /*
         * Existing accounts created before
         * signup-city metadata continue to use
         * their real profile location.
         */
        if (profileLocation) {
          setLocation(
            profileLocation,
          )

          window.localStorage
            .setItem(
              'join-location',
              JSON.stringify(
                profileLocation,
              ),
            )

          /*
           * Backfill auth metadata so profile
           * and auth identity become aligned.
           */
          const {
            error:
              metadataSyncError,
          } =
            await supabase.auth
              .updateUser({
                data: {
                  city:
                    profileLocation.city,
                  state:
                    profileLocation.state,
                  country:
                    profileLocation.country,
                },
              })

          if (
            metadataSyncError
          ) {
            console.warn(
              'JOIN could not synchronize location metadata:',
              metadataSyncError.message,
            )
          }
        }

        setLoading(false)
      }

    void loadLocation()

    return () => {
      cancelled = true
    }
  }, [
    user,
  ])

  const chooseCity =
    useCallback(
      async (
        city: CityOption,
      ) => {
        const nextLocation:
        UserLocation = {
          city:
            city.cityName,
          state:
            city.stateAbbr,
          country:
            city.country,
        }

        setLocation(
          nextLocation,
        )

        window.localStorage
          .setItem(
            'join-location',
            JSON.stringify(
              nextLocation,
            ),
          )

        if (!user) {
          return {
            error: null,
          }
        }

        setSaving(true)

        const {
          error:
            profileError,
        } = await supabase
          .from('profiles')
          .update({
            city:
              nextLocation.city,
            state:
              nextLocation.state,
            country:
              nextLocation.country,
          })
          .eq(
            'id',
            user.id,
          )

        if (profileError) {
          setSaving(false)

          return {
            error:
              profileError,
          }
        }

        const {
          error:
            metadataError,
        } =
          await supabase.auth
            .updateUser({
              data: {
                city:
                  nextLocation.city,
                state:
                  nextLocation.state,
                country:
                  nextLocation.country,
              },
            })

        setSaving(false)

        return {
          error:
            metadataError,
        }
      },
      [
        user,
      ],
    )

  return {
    location,
    loading,
    saving,
    chooseCity,
  }
}
