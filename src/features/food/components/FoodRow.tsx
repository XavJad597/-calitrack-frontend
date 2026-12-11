import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { theme } from '../../../theme/theme';
import { formatKcal } from '../../diary/format';
import { defaultPortionHint, kcalPerDefaultPortion } from '../nutrition';
import type { FoodSource, FoodSummary } from '../types';
import { SourceBadge } from './SourceBadge';

type FoodRowProps = {
  food: FoodSummary;
  onPress: () => void;
};

const SECOND_LINE_FALLBACK: Record<FoodSource, string> = {
  SEED: 'Local dish',
  CUSTOM: 'My food',
  COMMUNITY: 'Community food',
  OFF: 'Open Food Facts',
};

/** Search / recent result: name, brand or kind, portion hint, kcal per portion, source badge. */
export function FoodRow({ food, onPress }: FoodRowProps) {
  const kcal = formatKcal(kcalPerDefaultPortion(food));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${
        food.name
      }, ${kcal} kilocalories per ${defaultPortionHint(food)}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.texts}>
        <AppText variant="label" numberOfLines={1}>
          {food.name}
        </AppText>
        <AppText variant="caption" color="secondary" numberOfLines={1}>
          {food.brand ?? SECOND_LINE_FALLBACK[food.source]} ·{' '}
          {defaultPortionHint(food)}
        </AppText>
        <SourceBadge source={food.source} verified={food.verified} />
      </View>
      <AppText variant="label">{kcal} kcal</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.background.border,
    backgroundColor: theme.colors.background.surface,
  },
  pressed: {
    opacity: 0.85,
  },
  texts: {
    flex: 1,
    gap: 2,
    alignItems: 'flex-start',
  },
});
