import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { Card } from '../../../components/Card';
import { ProgressBar } from '../../../components/ProgressBar';
import { theme } from '../../../theme/theme';
import type { Goal } from '../../profile/goalApi';
import { formatGrams, formatKcal } from '../format';
import type { DiaryTotals } from '../types';

type MacroProgressCardProps = {
  totals: DiaryTotals;
  goal: Goal;
};

type Row = {
  label: string;
  current: number;
  target: number;
  unit: string;
  color: string;
};

/** "Daily calorie progress": Calories, Protein, Carbohydrates, Fat in this order (design-rules §7). */
export function MacroProgressCard({ totals, goal }: MacroProgressCardProps) {
  const { nutrition } = theme.colors;
  const rows: Row[] = [
    {
      label: 'Calories',
      current: totals.kcal,
      target: goal.targetKcal,
      unit: 'kcal',
      color: nutrition.calories,
    },
    {
      label: 'Protein',
      current: totals.proteinG,
      target: goal.proteinG,
      unit: 'g',
      color: nutrition.protein,
    },
    {
      label: 'Carbohydrates',
      current: totals.carbsG,
      target: goal.carbsG,
      unit: 'g',
      color: nutrition.carbohydrates,
    },
    {
      label: 'Fat',
      current: totals.fatG,
      target: goal.fatG,
      unit: 'g',
      color: nutrition.fat,
    },
  ];
  const percentCompleted =
    goal.targetKcal > 0 ? Math.round((totals.kcal / goal.targetKcal) * 100) : 0;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <AppText variant="heading">Daily calorie progress</AppText>
        <AppText variant="caption" color="secondary">
          {percentCompleted}% completed
        </AppText>
      </View>
      {rows.map(row => (
        <View key={row.label} style={styles.row}>
          <View style={styles.rowText}>
            <AppText variant="label">{row.label}</AppText>
            <AppText variant="label">
              {row.unit === 'kcal'
                ? `${formatKcal(row.current)} / ${formatKcal(row.target)} kcal`
                : `${formatGrams(row.current)} / ${formatGrams(row.target)} g`}
            </AppText>
          </View>
          <ProgressBar
            ratio={row.target > 0 ? row.current / row.target : 0}
            color={row.color}
          />
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: theme.spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  row: {
    gap: theme.spacing.xs,
  },
  rowText: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
