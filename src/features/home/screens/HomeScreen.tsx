import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { describeError } from '../../../api/describeError';
import { AppText } from '../../../components/AppText';
import { Banner } from '../../../components/Banner';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { Fab } from '../../../components/Fab';
import { Screen } from '../../../components/Screen';
import { Skeleton } from '../../../components/Skeleton';
import { theme } from '../../../theme/theme';
import {
  defaultMealForHour,
  MEAL_LABELS,
  MEAL_TYPES,
  type MealType,
} from '../../../types/meal';
import { CalorieRing } from '../../diary/components/CalorieRing';
import { MacroProgressCard } from '../../diary/components/MacroProgressCard';
import { formatShortDate, greetingForHour } from '../../diary/dates';
import { entriesByMeal, kcalOf } from '../../diary/dayMath';
import { formatKcal } from '../../diary/format';
import { useDiaryDay, useGoal, useRecentFoods } from '../../diary/queries';
import type { DiaryEntry } from '../../diary/types';
import { useTodayKey } from '../../diary/useTodayKey';
import { kcalPerDefaultPortion } from '../../food/nutrition';
import type { FoodSummary } from '../../food/types';

/** S04 – Home: today's calories, macros, meals and recent foods. */
export function HomeScreen() {
  const navigation = useNavigation();
  const todayKey = useTodayKey();
  const dayQuery = useDiaryDay(todayKey);
  const goalQuery = useGoal();
  const recentQuery = useRecentFoods();

  const day = dayQuery.data;
  const goal = goalQuery.data;
  const error = dayQuery.error ?? goalQuery.error;

  const addTo = (meal?: MealType) =>
    navigation.navigate('AddFood', { meal, date: todayKey });
  const quickAdd = (food: FoodSummary) =>
    navigation.navigate('FoodDetail', {
      foodId: food.id,
      meal: defaultMealForHour(new Date().getHours()),
      date: todayKey,
    });
  const retry = () => {
    dayQuery.refetch();
    goalQuery.refetch();
  };

  return (
    <View style={styles.fill}>
      <Screen scroll contentStyle={styles.content}>
        <View>
          <AppText variant="title">
            {greetingForHour(new Date().getHours())}
          </AppText>
          <AppText color="secondary">{formatShortDate(todayKey)}</AppText>
        </View>

        {error ? (
          <View style={styles.block}>
            <Banner tone="error" message={describeError(error)} />
            <Button variant="secondary" title="Try again" onPress={retry} />
          </View>
        ) : !day || !goal ? (
          <>
            <Skeleton height={260} />
            <Skeleton height={200} />
            <Skeleton height={180} />
          </>
        ) : (
          <>
            <Card style={styles.ringCard}>
              <CalorieRing eaten={day.totals.kcal} target={goal.targetKcal} />
              <AppText color="secondary">
                Eaten {formatKcal(day.totals.kcal)} · Target{' '}
                {formatKcal(goal.targetKcal)}
              </AppText>
              {day.entries.length === 0 && (
                <AppText variant="caption" color="secondary">
                  Log your first meal to see your progress.
                </AppText>
              )}
            </Card>

            <MacroProgressCard totals={day.totals} goal={goal} />

            <MealsToday
              entries={day.entries}
              onAdd={addTo}
              onOpenDiary={() =>
                navigation.navigate('Tabs', { screen: 'Diary' })
              }
            />
          </>
        )}

        {recentQuery.data && recentQuery.data.length > 0 && (
          <View style={styles.block}>
            <AppText variant="heading">Recent foods</AppText>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chips}
            >
              {recentQuery.data.map(food => (
                <RecentChip
                  key={food.id}
                  food={food}
                  onPress={() => quickAdd(food)}
                />
              ))}
            </ScrollView>
          </View>
        )}
      </Screen>
      <Fab onPress={() => addTo()} />
    </View>
  );
}

type MealsTodayProps = {
  entries: DiaryEntry[];
  onAdd: (meal: MealType) => void;
  onOpenDiary: () => void;
};

function MealsToday({ entries, onAdd, onOpenDiary }: MealsTodayProps) {
  const byMeal = entriesByMeal(entries);
  return (
    <Card>
      <AppText variant="heading">Meals today</AppText>
      {MEAL_TYPES.map(meal => {
        const mealEntries = byMeal[meal];
        return (
          <View key={meal} style={styles.mealRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${MEAL_LABELS[meal]}, open diary`}
              onPress={onOpenDiary}
              style={styles.mealInfo}
            >
              <AppText>{MEAL_LABELS[meal]}</AppText>
              <AppText variant="label">
                {mealEntries.length > 0
                  ? `${formatKcal(kcalOf(mealEntries))} kcal`
                  : '—'}
              </AppText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Add to ${MEAL_LABELS[meal]}`}
              hitSlop={8}
              onPress={() => onAdd(meal)}
              style={styles.plus}
            >
              <AppText variant="heading">+</AppText>
            </Pressable>
          </View>
        );
      })}
    </Card>
  );
}

function RecentChip({
  food,
  onPress,
}: {
  food: FoodSummary;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Add ${food.name}`}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
    >
      <AppText variant="label" numberOfLines={1}>
        {food.name}
      </AppText>
      <AppText variant="caption" color="secondary">
        {formatKcal(kcalPerDefaultPortion(food))} kcal
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  // Room so the last card is not hidden behind the floating button.
  content: {
    paddingBottom: 96,
  },
  block: {
    gap: theme.spacing.md,
  },
  ringCard: {
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.xl,
  },
  mealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  mealInfo: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.md,
  },
  plus: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.interactive.secondary,
  },
  chips: {
    gap: theme.spacing.sm,
  },
  chip: {
    maxWidth: 180,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.background.border,
    backgroundColor: theme.colors.background.surface,
  },
  pressed: {
    opacity: 0.85,
  },
});
