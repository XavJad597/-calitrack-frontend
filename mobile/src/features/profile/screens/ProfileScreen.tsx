import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { Button } from '../../../components/Button';
import { PlaceholderScreen } from '../../../components/PlaceholderScreen';
import { useAuth } from '../../auth/AuthContext';

export function ProfileScreen() {
  const navigation = useNavigation();
  const { signOut } = useAuth();
  return (
    <PlaceholderScreen
      code="S11"
      title="Profile & Settings"
      purpose="Profile, goals, My recipes, About (MIT · Open Food Facts ODbL), log out, delete account."
      links={[
        {
          label: 'My recipes → S12',
          onPress: () => navigation.navigate('Recipes'),
        },
        {
          label: 'Edit goals',
          onPress: () => navigation.navigate('EditGoals'),
        },
        {
          label: 'Delete account',
          onPress: () => navigation.navigate('DeleteAccount'),
        },
      ]}
    >
      <Button variant="secondary" title="Log out" onPress={signOut} />
    </PlaceholderScreen>
  );
}
