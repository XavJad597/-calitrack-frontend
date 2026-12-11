import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { AppText } from '../../../components/AppText';
import { theme } from '../../../theme/theme';
import { formatKcal } from '../format';

type CalorieRingProps = {
  eaten: number;
  target: number;
  size?: number;
};

const STROKE_WIDTH = 14;

/**
 * Ring with the remaining kcal in the centre. Over the target the ring stays full and turns
 * the warning color; the text stays neutral (design-rules §8).
 */
export function CalorieRing({ eaten, target, size = 180 }: CalorieRingProps) {
  const over = eaten > target;
  const ratio = target > 0 ? Math.min(1, eaten / target) : 0;
  const radius = (size - STROKE_WIDTH) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  const remaining = Math.abs(target - eaten);

  return (
    <View
      accessible
      accessibilityLabel={
        over
          ? `${formatKcal(remaining)} kilocalories over the target`
          : `${formatKcal(remaining)} kilocalories left`
      }
      style={{ width: size, height: size }}
    >
      <Svg width={size} height={size}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={theme.colors.nutrition.track}
          strokeWidth={STROKE_WIDTH}
          fill="none"
        />
        {ratio > 0 && (
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={
              over
                ? theme.colors.status.warning
                : theme.colors.nutrition.calories
            }
            strokeWidth={STROKE_WIDTH}
            strokeLinecap="round"
            strokeDasharray={`${circumference * ratio} ${circumference}`}
            fill="none"
            rotation={-90}
            origin={`${center}, ${center}`}
          />
        )}
      </Svg>
      <View style={styles.center} pointerEvents="none">
        <AppText variant="display">{formatKcal(remaining)}</AppText>
        <AppText variant="caption" color="secondary">
          {over ? 'kcal over' : 'kcal left'}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
