import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { theme } from '../theme/theme';
import { AppText } from './AppText';
import { InlineError } from './InlineError';

type TextFieldProps = Omit<TextInputProps, 'style' | 'secureTextEntry'> & {
  label: string;
  error?: string;
  /** Red border without a message (e.g. a row of fields sharing one message). */
  invalid?: boolean;
  hint?: string;
  /** Password field with a Show/Hide toggle. */
  password?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
};

export function TextField({
  label,
  error,
  invalid = false,
  hint,
  password = false,
  containerStyle,
  onFocus,
  onBlur,
  ...input
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);

  return (
    <View style={containerStyle}>
      <AppText variant="label" style={styles.label}>
        {label}
      </AppText>
      <View
        style={[
          styles.field,
          focused && styles.focused,
          error || invalid ? styles.invalid : null,
        ]}
      >
        <TextInput
          {...input}
          accessibilityLabel={label}
          secureTextEntry={password && hidden}
          placeholderTextColor={theme.colors.text.disabled}
          selectionColor={theme.colors.interactive.focus}
          style={styles.input}
          onFocus={event => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={event => {
            setFocused(false);
            onBlur?.(event);
          }}
        />
        {password && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            hitSlop={8}
            onPress={() => setHidden(value => !value)}
          >
            <AppText variant="label" color="secondary">
              {hidden ? 'Show' : 'Hide'}
            </AppText>
          </Pressable>
        )}
      </View>
      {error ? (
        <InlineError message={error} />
      ) : hint ? (
        <AppText variant="caption" color="secondary" style={styles.hint}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: theme.spacing.xs,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    paddingHorizontal: theme.spacing.md,
    gap: theme.spacing.sm,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.background.border,
    backgroundColor: theme.colors.background.surface,
  },
  focused: {
    borderColor: theme.colors.interactive.focus,
    borderWidth: 2,
  },
  invalid: {
    borderColor: theme.colors.status.error,
  },
  input: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.text.primary,
  },
  hint: {
    marginTop: theme.spacing.xs,
  },
});
