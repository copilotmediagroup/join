import {
  useQuery,
} from '@tanstack/react-query'

import {
  getPlanCardSocialState,
} from '../services/planSocialService'

export function usePlanCardSocial(
  planId: string,
  userId?: string,
) {
  return useQuery({
    queryKey: [
      'plan-card-social',
      planId,
      userId ?? 'anonymous',
    ],

    queryFn: () =>
      getPlanCardSocialState(
        planId,
        userId,
      ),

    staleTime:
      15_000,
  })
}
