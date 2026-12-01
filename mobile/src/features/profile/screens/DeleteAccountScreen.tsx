import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { PlaceholderScreen } from '../../../components/PlaceholderScreen';

export function DeleteAccountScreen() {
  const navigation = useNavigation();
  return (
    <PlaceholderScreen
      code="S11 delete"
      title="Delete account"
      purpose="Explains what is deleted; user must type DELETE to confirm."
      edges={['top', 'bottom']}
      links={[{ label: 'Cancel', onPress: () => navigation.goBack() }]}
    />
  );
}
