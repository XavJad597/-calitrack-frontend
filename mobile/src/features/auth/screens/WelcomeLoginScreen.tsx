import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { BackendStatus } from '../../../components/BackendStatus';
import { Button } from '../../../components/Button';
import { PlaceholderScreen } from '../../../components/PlaceholderScreen';
import { useAuth } from '../AuthContext';

export function WelcomeLoginScreen() {
  const navigation = useNavigation();
  const { signIn } = useAuth();

  return (
    <PlaceholderScreen
      code="S01"
      title="Welcome & Login"
      purpose="First impression + sign in. Email, password, Log in, Create account, Forgot password."
      edges={['top', 'bottom']}
      links={[
        {
          label: 'Create account → S03',
          onPress: () => navigation.navigate('Register'),
        },
        {
          label: 'Forgot password? → S02',
          onPress: () => navigation.navigate('ForgotPassword'),
        },
      ]}
    >
      <BackendStatus />
      {__DEV__ && (
        <Button
          title="Dev: skip login"
          onPress={() => signIn({ accessToken: 'dev', refreshToken: 'dev' })}
        />
      )}
    </PlaceholderScreen>
  );
}
