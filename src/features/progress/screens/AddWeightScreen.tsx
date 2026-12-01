import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { PlaceholderScreen } from '../../../components/PlaceholderScreen';

export function AddWeightScreen() {
  const navigation = useNavigation();
  return (
    <PlaceholderScreen
      code="S10 sheet"
      title="Add weight"
      purpose="kg input (1 decimal), date (default today), optional note."
      edges={['top', 'bottom']}
      links={[{ label: 'Close', onPress: () => navigation.goBack() }]}
    />
  );
}
