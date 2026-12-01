import React from 'react';
import { StyleSheet, View } from 'react-native';
import { PASSWORD_RULES } from '../features/auth/validation';
import { theme } from '../theme/theme';
import { AppText } from './AppText';

/** Live checklist of the password rules (same rules the backend enforces). */
export function PasswordChecklist({ password }: { password: string }) {
  return (
    <View style={styles.list}>
      {PASSWORD_RULES.map(rule => {
        const met = rule.test(password);
        return (
          <View
            key={rule.id}
            style={styles.row}
            accessible
            accessibilityLabel={`${rule.label}, ${met ? 'met' : 'not met'}`}
          >
            <View style={[styles.mark, met && styles.markMet]}>
              {met && (
                <AppText variant="caption" color="inverse" style={styles.tick}>
                  {'✓'}
                </AppText>
              )}
            </View>
            <AppText variant="caption" color={met ? 'primary' : 'secondary'}>
              {rule.label}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: theme.spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  mark: {
    width: 16,
    height: 16,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.background.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markMet: {
    backgroundColor: theme.colors.brand.deep,
    borderColor: theme.colors.brand.deep,
  },
  tick: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
  },
});
