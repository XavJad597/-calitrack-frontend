import { useMutation, useQuery } from '@tanstack/react-query';
import { getProfile, getMe } from './profileDetailsApi';
import { deleteAccount } from './accountApi';

export const profileKey = ['profile'] as const;

const FIVE_MINUTES = 5 * 60_000;

export const useProfile = () =>
  useQuery({
    queryKey: profileKey,
    queryFn: getProfile,
    staleTime: FIVE_MINUTES,
  });

export const meKey = ['me'] as const;

export const useMe = () =>
  useQuery({ queryKey: meKey, queryFn: getMe, staleTime: FIVE_MINUTES });

export const useDeleteAccount = () =>
  useMutation({ mutationFn: () => deleteAccount() });
