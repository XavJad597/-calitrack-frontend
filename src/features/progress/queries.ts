import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { profileKey } from '../profile/queries';
import {
  addWeight,
  deleteWeight,
  getWeights,
  type NewWeight,
} from './weightApi';

export const weightKeys = {
  all: ['weights'] as const,
};

export const useWeights = () =>
  useQuery({
    queryKey: weightKeys.all,
    queryFn: ({ signal }) => getWeights(signal),
  });

/** The profile carries the latest weigh-in, so it is refreshed together with the list. */
function useRefreshWeights() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: weightKeys.all }),
      queryClient.invalidateQueries({ queryKey: profileKey }),
    ]);
}

export function useAddWeight() {
  const refresh = useRefreshWeights();
  return useMutation({
    mutationFn: (weight: NewWeight) => addWeight(weight),
    onSuccess: refresh,
  });
}

export function useDeleteWeight() {
  const refresh = useRefreshWeights();
  return useMutation({
    mutationFn: (id: number) => deleteWeight(id),
    onSuccess: refresh,
  });
}
