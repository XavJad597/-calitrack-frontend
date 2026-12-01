import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { PlaceholderScreen } from '../../../components/PlaceholderScreen';

export function RegisterScreen() {
  const navigation = useNavigation();
  return (
    <PlaceholderScreen
      code="S03"
      title="Registration & Onboarding"
      purpose="6 steps: account · about you (sex, DOB, height, 18+) · weight · activity · objective · your target (Mifflin–St Jeor)."
      edges={['top', 'bottom']}
      links={[{ label: 'Back to login', onPress: () => navigation.goBack() }]}
    />
  );
}
