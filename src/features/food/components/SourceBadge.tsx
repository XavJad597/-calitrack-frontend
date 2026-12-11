import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { theme } from '../../../theme/theme';
import type { FoodSource } from '../types';

const LABELS: Record<FoodSource, string> = {
  SEED: 'Local',
  OFF: 'Open Food Facts',
  COMMUNITY: 'Community',
  CUSTOM: 'Custom',
};

type SourceBadgeProps = {
  source: FoodSource;
  verified?: boolean;
};

/** Where the food data comes from; community items without verification say so. */
export function SourceBadge({ source, verified = true }: SourceBadgeProps) {
  const label =
    source === 'COMMUNITY' && !verified
      ? 'Community, unverified'
      : LABELS[source];
  return (
    <View style={styles.badge}>
      <AppText variant="caption" color="secondary">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 1,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.background.secondary,
  },
});
