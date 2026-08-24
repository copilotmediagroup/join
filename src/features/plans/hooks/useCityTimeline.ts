import {
  useQuery,
} from '@tanstack/react-query'

import {
  getCityTimelinePlans,
} from '../services/planService'

export function useCityTimeline(
  city: string,
  state: string,
) {
  return useQuery({
    queryKey: [
      'city-timeline',
      city,
      state,
    ],

    queryFn: () =>
      getCityTimelinePlans(
        city,
        state,
      ),

    enabled:
      Boolean(
        city
        && state,
      ),

    staleTime:
      30_000,
  })
}
