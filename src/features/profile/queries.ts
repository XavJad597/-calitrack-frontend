import { useQuery } from '@tanstack/react-query';
import { getProfile } from './profileDetailsApi';

export const profileKey = ['profile'] as const;

const FIVE_MINUTES = 5 * 60_000;

export const useProfile = () =>
  useQuery({
    queryKey: profileKey,
    queryFn: getProfile,
    staleTime: FIVE_MINUTES,
  });
