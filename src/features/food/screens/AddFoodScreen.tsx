import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import React, { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { describeError } from '../../../api/describeError';
import { AppText } from '../../../components/AppText';
import { Banner } from '../../../components/Banner';
import { Button } from '../../../components/Button';
import { MealChips } from '../../../components/MealChips';
import { Screen } from '../../../components/Screen';
import { Skeleton } from '../../../components/Skeleton';
import { TextField } from '../../../components/TextField';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import type { RootStackParamList } from '../../../navigation/types';
import { theme } from '../../../theme/theme';
import { defaultMealForHour, type MealType } from '../../../types/meal';
import { useFoodSearch, useRecentFoods } from '../../diary/queries';
import { FoodRow } from '../components/FoodRow';
import type { FoodSummary } from '../types';

const MIN_SEARCH_LENGTH = 2;

/** S06 – Add food: pick a meal, search the catalogue or pick a recent food. */
export function AddFoodScreen() {
  const navigation = useNavigation();
  const { params } = useRoute<RouteProp<RootStackParamList, 'AddFood'>>();
  const [meal, setMeal] = useState<MealType>(
    () => params?.meal ?? defaultMealForHour(new Date().getHours()),
  );
  const [text, setText] = useState('');
  const trimmed = text.trim();
  const searchText = useDebouncedValue(trimmed);
  const searching = trimmed.length >= MIN_SEARCH_LENGTH;
  const waitingForTyping = searching && searchText !== trimmed;

  const recent = useRecentFoods();
  const search = useFoodSearch(searchText);
  const active = searching ? search : recent;
  const foods = waitingForTyping ? [] : active.data;

  const openFood = (food: FoodSummary) =>
    navigation.navigate('FoodDetail', {
      foodId: food.id,
      meal,
      date: params?.date,
    });

  const openCreateFood = () =>
    navigation.navigate('CreateFood', {
      meal,
      date: params?.date,
      name: searching ? trimmed : undefined,
    });

  const openScanner = () =>
    navigation.navigate('BarcodeScanner', { meal, date: params?.date });

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.header}>
        <AppText variant="title">Add food</AppText>
        <Button
          variant="text"
          title="Close"
          onPress={() => navigation.goBack()}
        />
      </View>

      <MealChips value={meal} onChange={setMeal} />

      <TextField
        label="Search foods"
        value={text}
        onChangeText={setText}
        placeholder="Roti, rice, banana…"
        returnKeyType="search"
        autoCorrect={false}
      />
      <Button variant="secondary" title="Scan barcode" onPress={openScanner} />

      <FlatList
        data={foods}
        keyExtractor={food => String(food.id)}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <AppText variant="label" color="secondary">
            {searching ? 'Results' : 'Recent'}
          </AppText>
        }
        renderItem={({ item }) => (
          <FoodRow food={item} onPress={() => openFood(item)} />
        )}
        ListEmptyComponent={
          <ListState
            loading={waitingForTyping || active.isLoading}
            error={active.error}
            onRetry={() => active.refetch()}
            searching={searching}
            text={trimmed}
          />
        }
        ListFooterComponent={
          <View style={styles.createFood}>
            <AppText color="secondary">Can't find it?</AppText>
            <Button
              variant="secondary"
              title="Create food"
              onPress={openCreateFood}
            />
          </View>
        }
      />
    </Screen>
  );
}

type ListStateProps = {
  loading: boolean;
  error: unknown;
  onRetry: () => void;
  searching: boolean;
  text: string;
};

function ListState({
  loading,
  error,
  onRetry,
  searching,
  text,
}: ListStateProps) {
  if (error) {
    return (
      <View style={styles.state}>
        <Banner tone="error" message={describeError(error)} />
        <Button variant="secondary" title="Try again" onPress={onRetry} />
      </View>
    );
  }
  if (loading) {
    return (
      <View style={styles.state}>
        <Skeleton height={64} />
        <Skeleton height={64} />
        <Skeleton height={64} />
      </View>
    );
  }
  return (
    <View style={styles.state}>
      <AppText color="secondary">
        {searching
          ? `No match for '${text}'.`
          : 'Nothing logged yet. Search for a food to add your first meal.'}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  list: {
    gap: theme.spacing.sm,
    paddingBottom: theme.spacing.xl,
  },
  state: {
    gap: theme.spacing.md,
    paddingTop: theme.spacing.md,
  },
  createFood: {
    gap: theme.spacing.sm,
    paddingTop: theme.spacing.lg,
  },
});
