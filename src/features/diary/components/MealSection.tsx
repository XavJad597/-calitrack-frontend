import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { Card } from '../../../components/Card';
import { theme } from '../../../theme/theme';
import { MEAL_LABELS, type MealType } from '../../../types/meal';
import { describePortion, kcalOf } from '../dayMath';
import { formatKcal } from '../format';
import type { DiaryEntry } from '../types';
import { SwipeToDeleteRow } from './SwipeToDeleteRow';

type MealSectionProps = {
  meal: MealType;
  entries: DiaryEntry[];
  onAdd: () => void;
  onOpenEntry: (entry: DiaryEntry) => void;
  onDeleteEntry: (entry: DiaryEntry) => void;
};

/** One meal of the day: entries (tap = edit, swipe left = delete) and an "Add to <meal>" row. */
export function MealSection({
  meal,
  entries,
  onAdd,
  onOpenEntry,
  onDeleteEntry,
}: MealSectionProps) {
  return (
    <Card>
      <View style={styles.header}>
        <AppText variant="heading">{MEAL_LABELS[meal]}</AppText>
        <AppText variant="label">{formatKcal(kcalOf(entries))} kcal</AppText>
      </View>

      {entries.map(entry => (
        <SwipeToDeleteRow
          key={entry.id}
          label={entry.foodName}
          onDelete={() => onDeleteEntry(entry)}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${entry.foodName}, ${describePortion(
              entry,
            )}, ${formatKcal(entry.kcal)} kilocalories`}
            onPress={() => onOpenEntry(entry)}
            style={({ pressed }) => [styles.entry, pressed && styles.pressed]}
          >
            <View style={styles.entryTexts}>
              <AppText numberOfLines={1}>{entry.foodName}</AppText>
              <AppText variant="caption" color="secondary">
                {describePortion(entry)}
              </AppText>
            </View>
            <AppText variant="label">{formatKcal(entry.kcal)}</AppText>
          </Pressable>
        </SwipeToDeleteRow>
      ))}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Add to ${MEAL_LABELS[meal]}`}
        onPress={onAdd}
        style={({ pressed }) => [styles.addRow, pressed && styles.pressed]}
      >
        <AppText variant="label">+ Add to {MEAL_LABELS[meal]}</AppText>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.md,
  },
  entryTexts: {
    flex: 1,
  },
  addRow: {
    paddingVertical: theme.spacing.md,
    alignItems: 'flex-start',
  },
  pressed: {
    opacity: 0.7,
  },
});
