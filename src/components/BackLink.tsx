import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { theme } from '../theme/theme';
import { AppText } from './AppText';

export function BackLink({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Go back"
      hitSlop={12}
      onPress={onPress}
      style={styles.link}
    >
      <AppText variant="label">{'‹ Back'}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: {
    minHeight: 40,
    justifyContent: 'center',
    paddingRight: theme.spacing.md,
  },
});
