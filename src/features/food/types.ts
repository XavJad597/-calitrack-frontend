export type FoodSource = 'OFF' | 'SEED' | 'COMMUNITY' | 'CUSTOM';

/** G = nutrition is per 100 g, ML = per 100 ml. */
export type FoodBasis = 'G' | 'ML';

/** A local unit such as "1 roti"; amount is grams or ml. */
export type Portion = {
  id: number;
  label: string;
  amount: number;
  isDefault: boolean;
};

/** Nutrition per 100 g/ml; null macros are unknown. */
export type FoodSummary = {
  id: number;
  source: FoodSource;
  name: string;
  brand: string | null;
  barcode: string | null;
  basis: FoodBasis;
  kcalPer100: number;
  proteinPer100: number | null;
  carbsPer100: number | null;
  fatPer100: number | null;
  verified: boolean;
  imageRef: string | null;
  defaultPortion: Portion | null;
};

export type FoodDetail = Omit<FoodSummary, 'defaultPortion'> & {
  portions: Portion[];
};
