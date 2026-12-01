import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import React from 'react';
import { PlaceholderScreen } from '../../../components/PlaceholderScreen';
import type { RootStackParamList } from '../../../navigation/types';
import { MEAL_LABELS } from '../../../types/meal';

export function AddFoodScreen() {
  const navigation = useNavigation();
  const { params } = useRoute<RouteProp<RootStackParamList, 'AddFood'>>();
  const meal = params?.meal;

  return (
    <PlaceholderScreen
      code="S06"
      title="Add food"
      purpose={`Meal chips${
        meal ? ` (pre-selected: ${MEAL_LABELS[meal]})` : ''
      }, search, barcode button, Recent / My foods / My recipes.`}
      edges={['top', 'bottom']}
      links={[
        {
          label: 'Tap food → S07',
          onPress: () =>
            navigation.navigate('FoodDetail', { foodId: 'sample', meal }),
        },
        {
          label: 'Scan → S08',
          onPress: () => navigation.navigate('BarcodeScanner', { meal }),
        },
        {
          label: 'Create food → S09',
          onPress: () => navigation.navigate('CreateFood', { meal }),
        },
        {
          label: 'My recipes → S12',
          onPress: () => navigation.navigate('Recipes'),
        },
        { label: 'Close', onPress: () => navigation.goBack() },
      ]}
    />
  );
}
