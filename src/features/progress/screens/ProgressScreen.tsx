import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { PlaceholderScreen } from '../../../components/PlaceholderScreen';

export function ProgressScreen() {
  const navigation = useNavigation();
  return (
    <PlaceholderScreen
      code="S10"
      title="Progress & Health"
      purpose="Current weight, BMI with WHO bands, weight chart (Should), weight history."
      links={[
        {
          label: 'Add weight',
          onPress: () => navigation.navigate('AddWeight'),
        },
      ]}
    />
  );
}
