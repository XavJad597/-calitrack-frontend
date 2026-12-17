import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { theme } from '../../../theme/theme';

type SettingsRowProps = {
  label: string;
  value?: string;
  /** Without it the row only shows information. */
  onPress?: () => void;
  /** 'danger' = error colour label with an icon (design-rules §10: bold text + icon). */
  tone?: 'default' | 'danger';
  testID?: string;
};

/** One line of a settings card: label left, value right, a chevron when it opens something. */
export function SettingsRow({
  label,
  value,
  onPress,
  tone = 'default',
  testID,
}: SettingsRowProps) {
  const danger = tone === 'danger';
  const content = (
    <>
      {danger ? (
        <View style={styles.badge}>
          <AppText variant="caption" color="inverse" style={styles.glyph}>
            !
          </AppText>
        </View>
      ) : null}
      <AppText
        variant={danger ? 'label' : 'body'}
        style={[styles.label, danger && styles.dangerLabel]}
      >
        {label}
      </AppText>
      {value ? (
        <AppText color="secondary" style={styles.value}>
          {value}
        </AppText>
      ) : null}
      {onPress && !danger ? (
        <AppText variant="heading" color="secondary">
          ›
        </AppText>
      ) : null}
    </>
  );

  if (!onPress) {
    return (
      <View
        accessible
        accessibilityLabel={value ? `${label}: ${value}` : label}
        testID={testID}
        style={styles.row}
      >
        {content}
      </View>
    );
  }
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}: ${value}` : label}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    minHeight: 48,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
  },
  pressed: {
    opacity: 0.7,
  },
  label: {
    flex: 1,
  },
  value: {
    flexShrink: 1,
    textAlign: 'right',
  },
  dangerLabel: {
    color: theme.colors.status.error,
  },
  badge: {
    width: 20,
    height: 20,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.status.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyph: {
    fontWeight: '700',
    lineHeight: 16,
  },
});
