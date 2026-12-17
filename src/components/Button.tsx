import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { theme } from '../theme/theme';
import { AppText } from './AppText';

export type ButtonVariant = 'primary' | 'secondary' | 'text';

type ButtonProps = {
  title: string;
  onPress: () => void;
  /** One primary button per screen/section (design-rules §6). */
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  /** 'danger' fills a primary button with the error colour, for irreversible actions. */
  tone?: 'default' | 'danger';
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  testID,
  tone = 'default',
}: ButtonProps) {
  const inactive = disabled || loading;
  const textColor = inactive
    ? 'disabled'
    : variant === 'primary'
    ? 'inverse'
    : 'primary';

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        tone === 'danger' && variant === 'primary' && styles.danger,
        inactive && variant !== 'text' && styles.inactive,
        pressed && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={theme.colors.text.disabled} />
      ) : (
        <AppText variant="label" color={textColor}>
          {title}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    backgroundColor: theme.colors.interactive.primary,
  },
  secondary: {
    backgroundColor: theme.colors.interactive.secondary,
  },
  text: {
    minHeight: 40,
  },
  danger: {
    backgroundColor: theme.colors.status.error,
  },
  inactive: {
    backgroundColor: theme.colors.background.secondary,
  },
  pressed: {
    opacity: 0.85,
  },
});
