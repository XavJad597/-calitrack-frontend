import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createFood,
  getFood,
  getRecentFoods,
  searchFoods,
} from '../food/foodApi';
import { getGoal } from '../profile/goalApi';
import {
  addDiaryEntry,
  deleteDiaryEntry,
  getDiaryDay,
  updateDiaryEntry,
} from './diaryApi';
import type { CreateFoodRequest } from '../food/createFoodForm';
import type { EntryChange, NewEntry } from './types';

export const queryKeys = {
  diary: ['diary'] as const,
  diaryDay: (date: string) => ['diary', 'day', date] as const,
  recentFoods: ['foods', 'recent'] as const,
  food: (foodId: number) => ['foods', 'detail', foodId] as const,
  foodSearch: (text: string) => ['foods', 'search', text] as const,
  foodSearches: ['foods', 'search'] as const,
  goal: ['goal'] as const,
};

const FIVE_MINUTES = 5 * 60_000;

export const useDiaryDay = (date: string, enabled = true) =>
  useQuery({
    queryKey: queryKeys.diaryDay(date),
    queryFn: ({ signal }) => getDiaryDay(date, signal),
    enabled,
  });

export const useGoal = () =>
  useQuery({
    queryKey: queryKeys.goal,
    queryFn: getGoal,
    staleTime: FIVE_MINUTES,
  });

export const useRecentFoods = () =>
  useQuery({
    queryKey: queryKeys.recentFoods,
    queryFn: () => getRecentFoods(),
  });

export const useFood = (foodId: number) =>
  useQuery({
    queryKey: queryKeys.food(foodId),
    queryFn: () => getFood(foodId),
    staleTime: FIVE_MINUTES,
  });

/** Search results for 2+ characters; shorter text runs no request. */
export const useFoodSearch = (text: string) =>
  useQuery({
    queryKey: queryKeys.foodSearch(text),
    queryFn: ({ signal }) => searchFoods(text, signal),
    enabled: text.length >= 2,
  });

/** Every diary change refreshes the days and the recent-foods list. */
function useRefreshDiaryOnSuccess() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.diary }),
      queryClient.invalidateQueries({ queryKey: queryKeys.recentFoods }),
    ]);
}

export function useAddEntry() {
  const refresh = useRefreshDiaryOnSuccess();
  return useMutation({
    mutationFn: (entry: NewEntry) => addDiaryEntry(entry),
    onSuccess: refresh,
  });
}

export function useUpdateEntry(entryId: number) {
  const refresh = useRefreshDiaryOnSuccess();
  return useMutation({
    mutationFn: (change: EntryChange) => updateDiaryEntry(entryId, change),
    onSuccess: refresh,
  });
}

export function useDeleteEntry() {
  const refresh = useRefreshDiaryOnSuccess();
  return useMutation({
    mutationFn: (entryId: number) => deleteDiaryEntry(entryId),
    onSuccess: refresh,
  });
}

/** A new food can match searches that were cached before it existed. */
export function useCreateFood() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: CreateFoodRequest) => createFood(request),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.foodSearches }),
  });
}
