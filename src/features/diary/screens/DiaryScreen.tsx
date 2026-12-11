import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { describeError } from '../../../api/describeError';
import { AppText } from '../../../components/AppText';
import { Banner } from '../../../components/Banner';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { Fab } from '../../../components/Fab';
import { Screen } from '../../../components/Screen';
import { Skeleton } from '../../../components/Skeleton';
import type { MainTabParamList } from '../../../navigation/types';
import { theme } from '../../../theme/theme';
import { MEAL_TYPES, type MealType } from '../../../types/meal';
import { CalendarModal } from '../components/CalendarModal';
import { MealSection } from '../components/MealSection';
import { addDays, describeDay, isDateKey } from '../dates';
import { entriesByMeal, withoutEntries } from '../dayMath';
import { formatGrams, formatKcal } from '../format';
import { useDiaryDay, useGoal } from '../queries';
import type { DiaryEntry, DiaryTotals } from '../types';
import { useTodayKey } from '../useTodayKey';
import { useUndoableDelete } from '../useUndoableDelete';

/** S05 – Food diary: one day at a time, grouped by meal. */
export function DiaryScreen() {
  const navigation = useNavigation();
  const { params } = useRoute<RouteProp<MainTabParamList, 'Diary'>>();
  const todayKey = useTodayKey();
  const [date, setDate] = useState(() =>
    isDateKey(params?.date) ? params.date : todayKey,
  );
  const [calendarOpen, setCalendarOpen] = useState(false);

  // Another screen can open the diary on a given day.
  useEffect(() => {
    if (isDateKey(params?.date)) {
      setDate(params.date);
    }
  }, [params?.date]);

  const dayQuery = useDiaryDay(date);
  const goalQuery = useGoal();
  const { hiddenIds, requestDelete } = useUndoableDelete();
  const day = dayQuery.data ? withoutEntries(dayQuery.data, hiddenIds) : null;
  const byMeal = day ? entriesByMeal(day.entries) : null;

  const addTo = (meal?: MealType) =>
    navigation.navigate('AddFood', { meal, date });
  const openEntry = (entry: DiaryEntry) => {
    if (entry.foodId === null) {
      return;
    }
    navigation.navigate('FoodDetail', {
      foodId: entry.foodId,
      entryId: entry.id,
      date,
    });
  };

  return (
    <View style={styles.fill}>
      <Screen scroll contentStyle={styles.content}>
        <DateSwitcher
          label={describeDay(date, todayKey)}
          onPrevious={() => setDate(addDays(date, -1))}
          onNext={() => setDate(addDays(date, 1))}
          onOpenCalendar={() => setCalendarOpen(true)}
        />
        {date > todayKey && (
          <AppText variant="caption" color="secondary">
            This day is in the future. You can plan ahead.
          </AppText>
        )}

        {dayQuery.isError ? (
          <View style={styles.errorBlock}>
            <Banner tone="error" message={describeError(dayQuery.error)} />
            <Button
              variant="secondary"
              title="Try again"
              onPress={() => dayQuery.refetch()}
            />
          </View>
        ) : !day || !byMeal ? (
          <>
            <Skeleton height={96} />
            <Skeleton height={140} />
            <Skeleton height={140} />
          </>
        ) : (
          <>
            <DaySummary
              totals={day.totals}
              targetKcal={goalQuery.data?.targetKcal}
              empty={day.entries.length === 0}
            />
            {MEAL_TYPES.map(meal => (
              <MealSection
                key={meal}
                meal={meal}
                entries={byMeal[meal]}
                onAdd={() => addTo(meal)}
                onOpenEntry={openEntry}
                onDeleteEntry={requestDelete}
              />
            ))}
          </>
        )}
      </Screen>
      <Fab onPress={() => addTo()} />
      <CalendarModal
        visible={calendarOpen}
        selectedKey={date}
        todayKey={todayKey}
        onSelect={selected => {
          setDate(selected);
          setCalendarOpen(false);
        }}
        onClose={() => setCalendarOpen(false)}
      />
    </View>
  );
}

type DateSwitcherProps = {
  label: string;
  onPrevious: () => void;
  onNext: () => void;
  onOpenCalendar: () => void;
};

function DateSwitcher({
  label,
  onPrevious,
  onNext,
  onOpenCalendar,
}: DateSwitcherProps) {
  return (
    <View style={styles.switcher}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Previous day"
        hitSlop={12}
        onPress={onPrevious}
      >
        <AppText variant="title">‹</AppText>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}, choose a date`}
        onPress={onOpenCalendar}
      >
        <AppText variant="title">{label}</AppText>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Next day"
        hitSlop={12}
        onPress={onNext}
      >
        <AppText variant="title">›</AppText>
      </Pressable>
    </View>
  );
}

type DaySummaryProps = {
  totals: DiaryTotals;
  targetKcal?: number;
  empty: boolean;
};

function DaySummary({ totals, targetKcal, empty }: DaySummaryProps) {
  const { nutrition } = theme.colors;
  return (
    <Card>
      <AppText variant="heading">
        {formatKcal(totals.kcal)}
        {targetKcal !== undefined ? ` / ${formatKcal(targetKcal)}` : ''} kcal
      </AppText>
      <View style={styles.macros}>
        <MacroStat
          label="Protein"
          grams={totals.proteinG}
          color={nutrition.protein}
        />
        <MacroStat
          label="Carbs"
          grams={totals.carbsG}
          color={nutrition.carbohydrates}
        />
        <MacroStat label="Fat" grams={totals.fatG} color={nutrition.fat} />
      </View>
      {empty && (
        <AppText variant="caption" color="secondary">
          Nothing logged for this day yet.
        </AppText>
      )}
    </Card>
  );
}

function MacroStat({
  label,
  grams,
  color,
}: {
  label: string;
  grams: number;
  color: string;
}) {
  return (
    <View style={styles.macro}>
      <View style={[styles.swatch, { backgroundColor: color }]} />
      <AppText variant="caption" color="secondary">
        {label}
      </AppText>
      <AppText variant="label">{formatGrams(grams)} g</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  // Room so the last meal is not hidden behind the floating button.
  content: {
    paddingBottom: 96,
  },
  switcher: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  errorBlock: {
    gap: theme.spacing.md,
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
