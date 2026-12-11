import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { theme } from '../../../theme/theme';
import { formatGrams, formatKcal } from '../../diary/format';
import type { Nutrition } from '../nutrition';

type NutritionSummaryProps = {
  nutrition: Nutrition;
  /** Reference line, e.g. "Per 100 g: 130 kcal". */
  perHundredLine: string;
};

/** Live nutrition of the chosen portion: kcal large, then P / C / F in their fixed colors. */
export function NutritionSummary({
  nutrition,
  perHundredLine,
}: NutritionSummaryProps) {
  const { nutrition: colors } = theme.colors;
  return (
    <View style={styles.container}>
      <View style={styles.kcalRow}>
        <AppText variant="display">{formatKcal(nutrition.kcal)}</AppText>
        <AppText color="secondary">kcal</AppText>
      </View>
      <View style={styles.macros}>
        <Macro
          label="Protein"
          value={nutrition.proteinG}
          color={colors.protein}
        />
        <Macro
          label="Carbs"
          value={nutrition.carbsG}
          color={colors.carbohydrates}
        />
        <Macro label="Fat" value={nutrition.fatG} color={colors.fat} />
      </View>
      <AppText variant="caption" color="secondary">
        {perHundredLine}
      </AppText>
    </View>
  );
}

function Macro({
  label,
  value,
  color,
}: {
  label: string;
  value: number | null;
  color: string;
}) {
  return (
    <View style={styles.macro}>
      <View style={[styles.swatch, { backgroundColor: color }]} />
      <AppText variant="caption" color="secondary">
        {label}
      </AppText>
      <AppText variant="label">
        {value === null ? '–' : `${formatGrams(value, 1)} g`}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.md,
  },
  kcalRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: theme.spacing.sm,
  },
  macros: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  macro: {
    flex: 1,
    gap: 2,
  },
  swatch: {
    height: 4,
    borderRadius: theme.radius.pill,
  },
});
