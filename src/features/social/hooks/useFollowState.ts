import {
  useQuery,
} from '@tanstack/react-query'

import {
  getFollowState,
} from '../services/followService'

export function useFollowState(
  viewerId: string | undefined,
  profileUserId: string | undefined,
) {
  return useQuery({
    queryKey: [
      'follow-state',
      viewerId
        ?? 'anonymous',
      profileUserId
        ?? 'unknown',
    ],

    queryFn: () =>
      getFollowState(
        viewerId!,
        profileUserId!,
      ),

    enabled:
      Boolean(
        viewerId
        && profileUserId,
      ),

    staleTime:
      10_000,
  })
}
