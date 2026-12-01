import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { PlaceholderScreen } from '../../../components/PlaceholderScreen';

export function ForgotPasswordScreen() {
  const navigation = useNavigation();
  return (
    <PlaceholderScreen
      code="S02"
      title="Forgot password"
      purpose="Email → 6-digit code → new password, then back to S01 with a success message."
      edges={['top', 'bottom']}
      links={[{ label: 'Back to login', onPress: () => navigation.goBack() }]}
    />
  );
}
