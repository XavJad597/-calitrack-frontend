import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import React from 'react';
import { PlaceholderScreen } from '../../../components/PlaceholderScreen';
import type { RootStackParamList } from '../../../navigation/types';

export function CreateFoodScreen() {
  const navigation = useNavigation();
  const { params } = useRoute<RouteProp<RootStackParamList, 'CreateFood'>>();
  const barcode = params?.barcode;

  return (
    <PlaceholderScreen
      code="S09"
      title={barcode ? "You're the first to add this product" : 'Create food'}
      purpose={`Local Food Commons form: name, brand, kcal, macros, serving, local portion.${
        barcode ? ` Barcode ${barcode}` : ''
      }`}
      edges={['top', 'bottom']}
      links={[
        {
          label: 'Save & add → S07',
          onPress: () =>
            navigation.navigate('FoodDetail', {
              foodId: 'new',
              meal: params?.meal,
            }),
        },
        { label: 'Back', onPress: () => navigation.goBack() },
      ]}
    />
  );
}
