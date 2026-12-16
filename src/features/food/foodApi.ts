import { api } from '../../api/client';
import type { FoodDetail, FoodSummary } from './types';
import type { CreateFoodRequest } from './createFoodForm';

export const searchFoods = (text: string, signal?: AbortSignal) =>
  api.get<FoodSummary[]>(`/api/foods?q=${encodeURIComponent(text)}`, {
    signal,
  });

export const getFood = (foodId: number) =>
  api.get<FoodDetail>(`/api/foods/${foodId}`);

/** Foods the user logged most recently, newest first. */
export const getRecentFoods = (limit = 10) =>
  api.get<FoodSummary[]>(`/api/foods/recent?limit=${limit}`);

/** Saves a private food, or a community food when shared. */
export const createFood = (request: CreateFoodRequest) =>
  api.post<FoodDetail>('/api/foods', request);
