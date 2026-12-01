import React from 'react';
import { StyleSheet, View } from 'react-native';
import { theme } from '../theme/theme';
import { AppText } from './AppText';

export type BannerTone = 'error' | 'success' | 'info' | 'warning';

const GLYPH: Record<BannerTone, string> = {
  error: '!',
  warning: '!',
  info: 'i',
  success: '✓',
};

type BannerProps = {
  tone: BannerTone;
  message: string;
  testID?: string;
};

/**
 * Status message. The status color is only used for the icon and border;
 * the message itself stays text.primary (design-rules §10).
 */
export function Banner({ tone, message, testID }: BannerProps) {
  const color = theme.colors.status[tone];
  return (
    <View
      testID={testID}
      accessibilityRole={tone === 'error' ? 'alert' : undefined}
      style={[styles.box, { borderColor: color }]}
    >
      <View style={[styles.badge, { backgroundColor: color }]}>
        <AppText variant="caption" color="inverse" style={styles.glyph}>
          {GLYPH[tone]}
        </AppText>
      </View>
      <AppText variant="body" style={styles.message}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.md,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    backgroundColor: theme.colors.background.surface,
  },
  badge: {
    width: 20,
    height: 20,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  glyph: {
    fontWeight: '700',
    lineHeight: 18,
  },
  message: {
    flex: 1,
  },
});
