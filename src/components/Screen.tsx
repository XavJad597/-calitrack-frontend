import React from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { theme } from '../theme/theme';

type ScreenProps = {
  children: React.ReactNode;
  scroll?: boolean;
  /** Tab screens: ['top']. Full screens without tab bar: ['top', 'bottom']. */
  edges?: Edge[];
  contentStyle?: StyleProp<ViewStyle>;
};

/** Screen wrapper: warm background (background.default) + safe areas. */
export function Screen({
  children,
  scroll = false,
  edges = ['top'],
  contentStyle,
}: ScreenProps) {
  return (
    <SafeAreaView edges={edges} style={styles.root}>
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.content, contentStyle]}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, styles.fill, contentStyle]}>
          {children}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.colors.background.default,
  },
  fill: {
    flex: 1,
  },
  content: {
    padding: theme.spacing.lg,
    gap: theme.spacing.lg,
  },
});
