import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { theme } from '../theme/theme';

type SkeletonProps = {
  height: number;
  style?: StyleProp<ViewStyle>;
};

/** Grey placeholder block shown while data loads. */
export function Skeleton({ height, style }: SkeletonProps) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        {
          height,
          borderRadius: theme.radius.lg,
          backgroundColor: theme.colors.background.secondary,
        },
        style,
      ]}
    />
  );
}
