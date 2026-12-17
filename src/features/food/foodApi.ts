import { api, ApiError } from '../../api/client';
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

/** null when no product has this barcode yet. */
export async function findFoodByBarcode(
  code: string,
): Promise<FoodDetail | null> {
  try {
    return await api.get<FoodDetail>(`/api/foods/barcode/${code}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }
    throw error;
  }
}
