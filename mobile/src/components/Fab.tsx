import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { theme } from '../theme/theme';
import { AppText } from './AppText';

type FabProps = {
  label?: string;
  onPress: () => void;
};

/** "+ Add food" floating action button, bottom-right above the tab bar. */
export function Fab({ label = '+ Add food', onPress }: FabProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.fab, pressed && styles.pressed]}
    >
      <AppText variant="label" color="inverse">
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: theme.spacing.lg,
    bottom: theme.spacing.lg,
    backgroundColor: theme.colors.interactive.primary,
    borderRadius: theme.radius.pill,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    elevation: 3,
  },
  pressed: {
    opacity: 0.85,
  },
});
