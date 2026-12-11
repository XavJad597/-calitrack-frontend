import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { describeError } from '../../../api/describeError';
import { AppText } from '../../../components/AppText';
import { Banner } from '../../../components/Banner';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { MealChips } from '../../../components/MealChips';
import { Screen } from '../../../components/Screen';
import { Skeleton } from '../../../components/Skeleton';
import { useSnackbar } from '../../../components/SnackbarProvider';
import type { RootStackParamList } from '../../../navigation/types';
import { theme } from '../../../theme/theme';
import {
  defaultMealForHour,
  MEAL_LABELS,
  type MealType,
} from '../../../types/meal';
import { toDateKey } from '../../diary/dates';
import { formatKcal, formatQuantity } from '../../diary/format';
import {
  useAddEntry,
  useDeleteEntry,
  useDiaryDay,
  useFood,
  useUpdateEntry,
} from '../../diary/queries';
import type { DiaryEntry } from '../../diary/types';
import { NutritionSummary } from '../components/NutritionSummary';
import { PortionPicker } from '../components/PortionPicker';
import { SourceBadge } from '../components/SourceBadge';
import {
  amountOf,
  caloriesMatchMacros,
  nutritionFor,
  plainUnitLabel,
} from '../nutrition';
import { checkQuantity } from '../quantity';
import type { FoodDetail, Portion } from '../types';

type Navigation = NativeStackNavigationProp<RootStackParamList, 'FoodDetail'>;

/** S07 – Food detail & portion. Add mode, or edit mode when the route has an entryId. */
export function FoodDetailScreen() {
  const navigation = useNavigation<Navigation>();
  const { params } = useRoute<RouteProp<RootStackParamList, 'FoodDetail'>>();
  const editing = params.entryId !== undefined;
  const date = params.date ?? toDateKey(new Date());

  const food = useFood(params.foodId);
  const day = useDiaryDay(date, editing);
  const entry = editing
    ? day.data?.entries.find(candidate => candidate.id === params.entryId)
    : undefined;

  const failure = food.error ?? (editing ? day.error : null);
  const loading = food.isLoading || (editing && day.isLoading);

  if (failure) {
    return (
      <Screen edges={['top', 'bottom']}>
        <Banner tone="error" message={describeError(failure)} />
        <Button
          variant="secondary"
          title="Try again"
          onPress={() => {
            food.refetch();
            day.refetch();
          }}
        />
        <Button
          variant="text"
          title="Close"
          onPress={() => navigation.goBack()}
        />
      </Screen>
    );
  }
  if (loading || !food.data) {
    return (
      <Screen edges={['top', 'bottom']}>
        <Skeleton height={40} />
        <Skeleton height={120} />
        <Skeleton height={160} />
      </Screen>
    );
  }
  if (editing && !entry) {
    return (
      <Screen edges={['top', 'bottom']}>
        <Banner tone="error" message="This entry no longer exists." />
        <Button
          variant="text"
          title="Close"
          onPress={() => navigation.goBack()}
        />
      </Screen>
    );
  }

  return (
    <FoodDetailForm
      food={food.data}
      entry={entry}
      date={date}
      initialMeal={
        entry?.meal ?? params.meal ?? defaultMealForHour(new Date().getHours())
      }
    />
  );
}

type FoodDetailFormProps = {
  food: FoodDetail;
  entry?: DiaryEntry;
  date: string;
  initialMeal: MealType;
};

function FoodDetailForm({
  food,
  entry,
  date,
  initialMeal,
}: FoodDetailFormProps) {
  const navigation = useNavigation<Navigation>();
  const snackbar = useSnackbar();
  const start = startingPortion(food, entry);

  const [unit, setUnit] = useState<Portion | null>(start.unit);
  const [quantityText, setQuantityText] = useState(
    formatQuantity(start.quantity),
  );
  const [meal, setMeal] = useState<MealType>(initialMeal);

  const add = useAddEntry();
  const update = useUpdateEntry(entry?.id ?? 0);
  const remove = useDeleteEntry();
  const saving = add.isPending || update.isPending || remove.isPending;
  const failure = add.error ?? update.error ?? remove.error;

  const check = checkQuantity(quantityText, unit);
  const quantity = 'value' in check ? check.value : null;
  const nutrition =
    quantity === null ? null : nutritionFor(food, amountOf(unit, quantity));

  const changeUnit = (next: Portion | null) => {
    setUnit(next);
    setQuantityText(formatQuantity(next ? 1 : 100));
  };

  const submit = () => {
    if (quantity === null) {
      return;
    }
    const change = { meal, portionId: unit?.id ?? null, quantity };
    if (entry) {
      update.mutate(change, {
        onSuccess: () => {
          snackbar.show({ message: 'Changes saved' });
          navigation.goBack();
        },
      });
    } else {
      add.mutate(
        { ...change, date, foodId: food.id },
        {
          onSuccess: () => {
            snackbar.show({
              message: `${food.name} added to ${MEAL_LABELS[meal]}`,
            });
            navigation.popToTop();
          },
        },
      );
    }
  };

  const deleteEntry = () => {
    if (!entry) {
      return;
    }
    remove.mutate(entry.id, {
      onSuccess: () => {
        snackbar.show({ message: `${entry.foodName} deleted` });
        navigation.goBack();
      },
    });
  };

  return (
    <Screen scroll edges={['top', 'bottom']}>
      <View style={styles.header}>
        <AppText variant="title" style={styles.title}>
          {food.name}
        </AppText>
        <Button
          variant="text"
          title="Close"
          onPress={() => navigation.goBack()}
        />
      </View>

      <View style={styles.sourceLine}>
        <AppText color="secondary">{food.brand ?? ''}</AppText>
        <SourceBadge source={food.source} verified={food.verified} />
      </View>
      {food.source === 'OFF' && (
        <AppText variant="caption" color="secondary">
          Data from Open Food Facts
        </AppText>
      )}
      {!caloriesMatchMacros(food) && (
        <Banner
          tone="warning"
          message="Check values: the calories do not match the protein, carbs and fat."
        />
      )}

      <Card>
        <PortionPicker
          portions={food.portions}
          basis={food.basis}
          unit={unit}
          onUnitChange={changeUnit}
          quantityText={quantityText}
          onQuantityTextChange={setQuantityText}
          error={'error' in check ? check.error : undefined}
        />
      </Card>

      <Card>
        <NutritionSummary
          nutrition={
            nutrition ?? { kcal: 0, proteinG: null, carbsG: null, fatG: null }
          }
          perHundredLine={`Per 100 ${plainUnitLabel(food.basis)}: ${formatKcal(
            food.kcalPer100,
          )} kcal`}
        />
      </Card>

      <MealChips value={meal} onChange={setMeal} />

      {failure ? (
        <Banner tone="error" message={describeError(failure)} />
      ) : null}

      <Button
        title={entry ? 'Save changes' : `Add to ${MEAL_LABELS[meal]}`}
        onPress={submit}
        disabled={quantity === null}
        loading={saving}
      />
      {entry && (
        <Button
          variant="secondary"
          title="Delete"
          onPress={deleteEntry}
          disabled={saving}
        />
      )}
    </Screen>
  );
}

/** The unit and quantity the form opens with: the entry's own when editing, else the default portion. */
function startingPortion(
  food: FoodDetail,
  entry?: DiaryEntry,
): { unit: Portion | null; quantity: number } {
  if (entry) {
    const portion =
      food.portions.find(candidate => candidate.id === entry.portionId) ?? null;
    if (portion) {
      return { unit: portion, quantity: entry.quantity };
    }
    // Plain g/ml, or the portion unit was removed: fall back to the logged amount.
    const loggedInPlainUnit = entry.portionLabel === plainUnitLabel(food.basis);
    return {
      unit: null,
      quantity: loggedInPlainUnit
        ? entry.quantity
        : entry.amount ?? entry.quantity,
    };
  }
  const portion =
    food.portions.find(candidate => candidate.isDefault) ??
    food.portions[0] ??
    null;
  return portion
    ? { unit: portion, quantity: 1 }
    : { unit: null, quantity: 100 };
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  title: {
    flex: 1,
  },
  sourceLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
});
