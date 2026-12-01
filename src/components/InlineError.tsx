import React from 'react';
import { StyleSheet, View } from 'react-native';
import { theme } from '../theme/theme';
import { AppText } from './AppText';

/** Small error line under a field: red icon + message in text.primary. */
export function InlineError({ message }: { message: string }) {
  return (
    <View style={styles.row} accessibilityRole="alert">
      <View style={styles.badge}>
        <AppText variant="caption" color="inverse" style={styles.glyph}>
          !
        </AppText>
      </View>
      <AppText variant="caption" style={styles.text}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  badge: {
    width: 16,
    height: 16,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.status.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyph: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
  },
  text: {
    flex: 1,
  },
});
