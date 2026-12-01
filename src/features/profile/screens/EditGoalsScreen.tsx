import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { PlaceholderScreen } from '../../../components/PlaceholderScreen';

export function EditGoalsScreen() {
  const navigation = useNavigation();
  return (
    <PlaceholderScreen
      code="S11 goals"
      title="Edit goals"
      purpose="Objective, suggested target (read-only), active target with safe-floor warning."
      edges={['top', 'bottom']}
      links={[{ label: 'Back', onPress: () => navigation.goBack() }]}
    />
  );
}
