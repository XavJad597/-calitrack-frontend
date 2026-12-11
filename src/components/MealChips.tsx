import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { theme } from '../theme/theme';
import { MEAL_LABELS, MEAL_TYPES, type MealType } from '../types/meal';
import { AppText } from './AppText';

type MealChipsProps = {
  value: MealType;
  onChange: (meal: MealType) => void;
};

/** Breakfast · Lunch · Dinner · Snacks selector (S06, S07). */
export function MealChips({ value, onChange }: MealChipsProps) {
  return (
    <View accessibilityRole="radiogroup" style={styles.row}>
      {MEAL_TYPES.map(meal => {
        const selected = meal === value;
        return (
          <Pressable
            key={meal}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(meal)}
            style={[styles.chip, selected && styles.selected]}
          >
            <AppText variant="label">{MEAL_LABELS[meal]}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  chip: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.pill,
    borderWidth: 1.5,
    borderColor: theme.colors.background.border,
    backgroundColor: theme.colors.background.surface,
  },
  selected: {
    borderColor: theme.colors.brand.deep,
    backgroundColor: theme.colors.interactive.selected,
  },
});
