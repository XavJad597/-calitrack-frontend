import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { DiaryScreen } from '../features/diary/screens/DiaryScreen';
import { HomeScreen } from '../features/home/screens/HomeScreen';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { ProgressScreen } from '../features/progress/screens/ProgressScreen';
import { theme } from '../theme/theme';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

// TODO: replace with real icons once react-native-svg is added (week 2/3).
function TabIcon({ color, focused }: { color: string; focused: boolean }) {
  return (
    <View
      style={[
        styles.icon,
        { borderColor: color },
        focused && { backgroundColor: color },
      ]}
    />
  );
}

const renderTabIcon = (props: { color: string; focused: boolean }) => (
  <TabIcon {...props} />
);

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarIcon: renderTabIcon,
        tabBarActiveTintColor: theme.colors.brand.primary,
        tabBarInactiveTintColor: theme.colors.text.disabled,
        tabBarStyle: {
          backgroundColor: theme.colors.background.surface,
          borderTopColor: theme.colors.background.border,
        },
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Diary" component={DiaryScreen} />
      <Tab.Screen name="Progress" component={ProgressScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 2,
  },
});
