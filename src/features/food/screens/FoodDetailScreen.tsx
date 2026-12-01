import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import React from 'react';
import { PlaceholderScreen } from '../../../components/PlaceholderScreen';
import type { RootStackParamList } from '../../../navigation/types';

export function FoodDetailScreen() {
  const navigation = useNavigation();
  const { params } = useRoute<RouteProp<RootStackParamList, 'FoodDetail'>>();
  const editMode = params.entryId !== undefined;

  return (
    <PlaceholderScreen
      code="S07"
      title={editMode ? 'Edit entry' : 'Food detail & portion'}
      purpose={`Portion picker, live kcal + P/C/F, meal selector. foodId=${params.foodId}`}
      edges={['top', 'bottom']}
      links={[
        {
          label: editMode ? 'Save changes' : 'Add → back to Diary',
          onPress: () => navigation.navigate('Tabs', { screen: 'Diary' }),
        },
        { label: 'Close', onPress: () => navigation.goBack() },
      ]}
    />
  );
}
