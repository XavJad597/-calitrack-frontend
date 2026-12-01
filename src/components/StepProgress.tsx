import React from 'react';
import { StyleSheet, View } from 'react-native';
import { theme } from '../theme/theme';
import { AppText } from './AppText';

type StepProgressProps = {
  /** 1-based current step. */
  step: number;
  total: number;
};

export function StepProgress({ step, total }: StepProgressProps) {
  return (
    <View
      style={styles.wrap}
      accessible
      accessibilityLabel={`Step ${step} of ${total}`}
    >
      <View style={styles.bar}>
        {Array.from({ length: total }, (_, index) => (
          <View
            key={index}
            style={[styles.segment, index < step && styles.segmentDone]}
          />
        ))}
      </View>
      <AppText variant="caption" color="secondary">
        Step {step} of {total}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  bar: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
  },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.background.border,
  },
  segmentDone: {
    backgroundColor: theme.colors.brand.deep,
  },
});
