/**
 * CaliTrack – app root.
 * Providers: safe area → React Query → auth → navigation.
 */
import { NavigationContainer } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { queryClient } from './src/api/queryClient';
import { AuthProvider } from './src/features/auth/AuthContext';
import { navigationTheme } from './src/navigation/navigationTheme';
import { RootNavigator } from './src/navigation/RootNavigator';
import { SnackbarProvider } from './src/components/SnackbarProvider';

function App() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <SnackbarProvider>
            <NavigationContainer theme={navigationTheme}>
              <StatusBar barStyle="dark-content" />
              <RootNavigator />
            </NavigationContainer>
          </SnackbarProvider>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

export default App;
