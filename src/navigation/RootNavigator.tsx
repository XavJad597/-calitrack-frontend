import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useAuth } from '../features/auth/AuthContext';
import { ForgotPasswordScreen } from '../features/auth/screens/ForgotPasswordScreen';
import { RegisterScreen } from '../features/auth/screens/RegisterScreen';
import { WelcomeLoginScreen } from '../features/auth/screens/WelcomeLoginScreen';
import { AddFoodScreen } from '../features/food/screens/AddFoodScreen';
import { BarcodeScannerScreen } from '../features/food/screens/BarcodeScannerScreen';
import { CreateFoodScreen } from '../features/food/screens/CreateFoodScreen';
import { FoodDetailScreen } from '../features/food/screens/FoodDetailScreen';
import { DeleteAccountScreen } from '../features/profile/screens/DeleteAccountScreen';
import { EditGoalsScreen } from '../features/profile/screens/EditGoalsScreen';
import { AddWeightScreen } from '../features/progress/screens/AddWeightScreen';
import { RecipesScreen } from '../features/recipes/screens/RecipesScreen';
import { theme } from '../theme/theme';
import { MainTabs } from './MainTabs';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { status } = useAuth();

  if (status === 'loading') {
    return (
      <View style={styles.splash}>
        <ActivityIndicator color={theme.colors.brand.deep} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.background.default },
      }}
    >
      {status === 'signedIn' ? (
        <>
          <Stack.Screen name="Tabs" component={MainTabs} />

          {/* Sheets (S06, S07, Add weight). TODO: switch to @gorhom/bottom-sheet
              when S06 is built; modal presentation is the stand-in for now. */}
          <Stack.Group screenOptions={{ presentation: 'modal' }}>
            <Stack.Screen name="AddFood" component={AddFoodScreen} />
            <Stack.Screen name="FoodDetail" component={FoodDetailScreen} />
            <Stack.Screen name="AddWeight" component={AddWeightScreen} />
          </Stack.Group>

          {/* Full screens without tab bar. */}
          <Stack.Screen
            name="BarcodeScanner"
            component={BarcodeScannerScreen}
            options={{ presentation: 'fullScreenModal' }}
          />
          <Stack.Screen name="CreateFood" component={CreateFoodScreen} />
          <Stack.Screen name="Recipes" component={RecipesScreen} />
          <Stack.Screen name="EditGoals" component={EditGoalsScreen} />
          <Stack.Screen name="DeleteAccount" component={DeleteAccountScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="Welcome" component={WelcomeLoginScreen} />
          <Stack.Screen
            name="ForgotPassword"
            component={ForgotPasswordScreen}
          />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background.default,
  },
});
