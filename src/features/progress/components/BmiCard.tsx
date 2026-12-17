import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { Card } from '../../../components/Card';
import { Skeleton } from '../../../components/Skeleton';
import { theme } from '../../../theme/theme';
import { bmiBandOf } from '../bmi';
import { BmiScale } from './BmiScale';

export type BmiCardState =
  | { kind: 'loading' }
  | { kind: 'unavailable' }
  | { kind: 'ready'; bmi: number };

/** BMI with the WHO bands. Without a height from the profile it says what is missing. */
export function BmiCard({ state }: { state: BmiCardState }) {
  if (state.kind === 'loading') {
    return <Skeleton height={220} />;
  }

  return (
    <Card>
      <AppText variant="label" color="secondary">
        BMI
      </AppText>
      {state.kind === 'unavailable' ? (
        <AppText color="secondary">
          BMI needs your height, and your profile does not have one yet.
        </AppText>
      ) : (
        <>
          <View style={styles.value}>
            <AppText variant="display">{state.bmi.toFixed(1)}</AppText>
            <AppText variant="heading" color="secondary">
              {bmiBandOf(state.bmi).label}
            </AppText>
          </View>
          <BmiScale bmi={state.bmi} />
          <AppText variant="caption" color="secondary">
            BMI is a screening indicator, not a diagnosis.
          </AppText>
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  value: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: theme.spacing.sm,
  },
});
