import React from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { theme } from '../theme/theme';

type CardProps = ViewProps & {
  /** 'surface' = white card (default). 'secondary' = soft tint, use sparingly. */
  tone?: 'surface' | 'secondary';
};

export function Card({ tone = 'surface', style, ...rest }: CardProps) {
  return (
    <View
      style={[styles.base, tone === 'secondary' && styles.secondary, style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: theme.colors.background.surface,
    borderColor: theme.colors.background.border,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  secondary: {
    backgroundColor: theme.colors.background.secondary,
    borderColor: theme.colors.background.secondary,
  },
});
