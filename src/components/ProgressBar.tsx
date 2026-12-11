import React from 'react';
import { StyleSheet, View } from 'react-native';
import { theme } from '../theme/theme';

type ProgressBarProps = {
  /** 0 to 1; values outside are clamped. */
  ratio: number;
  /** Nutrient color from theme.colors.nutrition. */
  color: string;
  height?: number;
};

/** Pill-shaped bar: nutrient color on the nutrition track (design-rules §7). */
export function ProgressBar({ ratio, color, height = 10 }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(1, ratio));
  return (
    <View style={[styles.track, { height }]}>
      <View
        style={[
          styles.fill,
          { width: `${clamped * 100}%`, backgroundColor: color },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.nutrition.track,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: theme.radius.pill,
  },
});
