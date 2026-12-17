import { useNavigation } from '@react-navigation/native';
import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { describeError } from '../../../api/describeError';
import { AppText } from '../../../components/AppText';
import { Banner } from '../../../components/Banner';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { Screen } from '../../../components/Screen';
import { Skeleton } from '../../../components/Skeleton';
import { useUndoableRemoval } from '../../../hooks/useUndoableRemoval';
import { theme } from '../../../theme/theme';
import { useTodayKey } from '../../diary/useTodayKey';
import { useProfile } from '../../profile/queries';
import { calculateBmi } from '../bmi';
import { BmiCard, type BmiCardState } from '../components/BmiCard';
import { CurrentWeightCard } from '../components/CurrentWeightCard';
import { WeightChartCard } from '../components/WeightChartCard';
import { WeightHistoryList } from '../components/WeightHistoryList';
import { useDeleteWeight, useWeights } from '../queries';
import type { WeightEntry } from '../weightApi';
import { summarizeWeights } from '../weightStats';

const weighInDeletedMessage = () => 'Weigh-in deleted';

/** S10 – Progress & Health: current weight, BMI, weight chart and history. */
export function ProgressScreen() {
  const navigation = useNavigation();
  const todayKey = useTodayKey();
  const weights = useWeights();
  const profile = useProfile();
  const { mutate: deleteOnServer } = useDeleteWeight();
  const { hiddenIds, requestRemoval } = useUndoableRemoval<WeightEntry>({
    deleteOnServer,
    messageFor: weighInDeletedMessage,
  });

  const entries = useMemo(
    () => weights.data?.filter(entry => !hiddenIds.includes(entry.id)),
    [weights.data, hiddenIds],
  );
  const summary = entries ? summarizeWeights(entries) : null;
  const openAddWeight = () => navigation.navigate('AddWeight');

  return (
    <Screen scroll>
      <AppText variant="title">Progress</AppText>

      {weights.isError && !weights.data ? (
        <View style={styles.errorBlock}>
          <Banner tone="error" message={describeError(weights.error)} />
          <Button
            variant="secondary"
            title="Try again"
            onPress={() => weights.refetch()}
          />
        </View>
      ) : !entries ? (
        <>
          <Skeleton height={170} />
          <Skeleton height={220} />
          <Skeleton height={260} />
        </>
      ) : !summary ? (
        <Card>
          <AppText variant="heading">No weigh-ins yet</AppText>
          <AppText color="secondary">
            Add your weight to follow your progress.
          </AppText>
          <Button
            title="Add weight"
            onPress={openAddWeight}
            style={styles.emptyButton}
          />
        </Card>
      ) : (
        <>
          <CurrentWeightCard summary={summary} onAddWeight={openAddWeight} />
          <BmiCard state={bmiStateOf(profile, summary.currentKg)} />
          <WeightChartCard entries={entries} todayKey={todayKey} />
          <WeightHistoryList
            entries={entries}
            todayKey={todayKey}
            onDelete={requestRemoval}
          />
        </>
      )}
    </Screen>
  );
}

function bmiStateOf(
  profile: ReturnType<typeof useProfile>,
  currentKg: number,
): BmiCardState {
  if (profile.isPending) {
    return { kind: 'loading' };
  }
  const bmi = profile.data
    ? calculateBmi(currentKg, profile.data.heightCm)
    : null;
  return bmi === null ? { kind: 'unavailable' } : { kind: 'ready', bmi };
}

const styles = StyleSheet.create({
  errorBlock: {
    gap: theme.spacing.md,
  },
  emptyButton: {
    marginTop: theme.spacing.sm,
  },
});
