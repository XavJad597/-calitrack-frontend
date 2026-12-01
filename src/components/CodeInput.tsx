import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { sanitizeCode } from '../features/auth/sanitizeCode';
import { theme } from '../theme/theme';
import { AppText } from './AppText';

type CodeInputProps = {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  invalid?: boolean;
  autoFocus?: boolean;
};

/**
 * One boxed digit per position. A single invisible TextInput receives the
 * typing and pasting, so the system "paste" and SMS code suggestions work.
 */
export function CodeInput({
  value,
  onChange,
  length = 6,
  invalid = false,
  autoFocus = false,
}: CodeInputProps) {
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      accessibilityLabel={`Verification code, ${length} digits`}
      onPress={() => inputRef.current?.focus()}
      style={styles.row}
    >
      {Array.from({ length }, (_, index) => {
        const active = focused && index === Math.min(value.length, length - 1);
        return (
          <View
            key={index}
            style={[
              styles.box,
              active && styles.boxActive,
              invalid && styles.boxInvalid,
            ]}
          >
            <AppText variant="title">{value[index] ?? ''}</AppText>
          </View>
        );
      })}
      <TextInput
        ref={inputRef}
        testID="code-input"
        value={value}
        onChangeText={text => onChange(sanitizeCode(text, length))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        autoFocus={autoFocus}
        caretHidden
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={styles.hiddenInput}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  box: {
    flex: 1,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.background.border,
    backgroundColor: theme.colors.background.surface,
  },
  boxActive: {
    borderColor: theme.colors.interactive.focus,
    borderWidth: 2,
  },
  boxInvalid: {
    borderColor: theme.colors.status.error,
  },
  hiddenInput: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0,
  },
});
