import type { NavigatorScreenParams } from '@react-navigation/native';
import type { MealType } from '../types/meal';

/** Bottom tabs – visible on S04, S05, S10, S11 only. */
export type MainTabParamList = {
  Home: undefined; // S04
  Diary: { date?: string } | undefined; // S05 (date = YYYY-MM-DD)
  Progress: undefined; // S10
  Profile: undefined; // S11
};

/** Root stack: auth screens when signed out, app screens when signed in. */
export type RootStackParamList = {
  // Signed out
  Welcome: { notice?: 'passwordReset' } | undefined; // S01
  ForgotPassword: undefined; // S02
  Register: undefined; // S03

  // Signed in
  Tabs: NavigatorScreenParams<MainTabParamList>;
  AddFood: { meal?: MealType; date?: string } | undefined; // S06 (sheet), date = YYYY-MM-DD
  // S07 (sheet): add mode, or edit mode when entryId is set (the entry is read from the day `date`).
  FoodDetail: {
    foodId: number;
    meal?: MealType;
    date?: string;
    entryId?: number;
  };
  BarcodeScanner: { meal?: MealType; date?: string } | undefined; // S08
  // S09: name pre-fills the form; a barcode means "first to add this product".
  CreateFood:
    | { barcode?: string; meal?: MealType; name?: string; date?: string }
    | undefined;
  Recipes: undefined; // S12
  AddWeight: undefined; // sheet from S10
  EditGoals: undefined; // from S11
  DeleteAccount: undefined; // from S11
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
