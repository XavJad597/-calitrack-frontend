import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { Banner } from '../../../components/Banner';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { TextField } from '../../../components/TextField';
import { theme } from '../../../theme/theme';
import {
  SAFE_FLOOR_KCAL,
  calculateTarget,
  formatKcal,
  isBelowFloor,
  macroTargets,
} from '../calorieTarget';
import { ageOn } from '../dateOfBirth';
import type { ProfileInputs } from '../types';
import { StepLayout } from './StepLayout';

const MIN_CUSTOM_KCAL = 800;
const MAX_CUSTOM_KCAL = 6000;

type TargetStepProps = {
  inputs: ProfileInputs;
  submitting: boolean;
  /** Error from creating the account (network, server). */
  error?: string;
  onStart: (targetKcal: number) => void;
};

/** Step 6 – Your target: suggested kcal + macros, optional inline adjust. */
export function TargetStep({
  inputs,
  submitting,
  error,
  onStart,
}: TargetStepProps) {
  const suggestion = useMemo(
    () => calculateTarget(inputs, ageOn(inputs.dateOfBirth, new Date())),
    [inputs],
  );
  const [adjusting, setAdjusting] = useState(false);
  const [custom, setCustom] = useState(String(suggestion.kcal));

  const customValue = /^\d{3,4}$/.test(custom.trim())
    ? Number(custom.trim())
    : null;
  const customValid =
    customValue !== null &&
    customValue >= MIN_CUSTOM_KCAL &&
    customValue <= MAX_CUSTOM_KCAL;
  const active = adjusting && customValid ? customValue : suggestion.kcal;
  const canStart = !adjusting || customValid;
  const macros = macroTargets(active);
  const floor = SAFE_FLOOR_KCAL[inputs.sex];

  return (
    <StepLayout
      title="Your daily target"
      actions={
        <>
          <Button
            title="Start tracking"
            testID="start-tracking"
            loading={submitting}
            disabled={!canStart}
            onPress={() => onStart(active)}
          />
          <Button
            variant="secondary"
            title={adjusting ? 'Use suggested target' : 'Adjust target'}
            disabled={submitting}
            onPress={() => {
              setCustom(String(suggestion.kcal));
              setAdjusting(value => !value);
            }}
          />
        </>
      }
    >
      {error ? <Banner tone="error" message={error} /> : null}

      <Card style={styles.card}>
        <AppText variant="display" testID="target-kcal">
          {formatKcal(active)}
        </AppText>
        <AppText color="secondary">kcal per day</AppText>

        <View style={styles.macros}>
          <Macro
            label="Protein"
            grams={macros.proteinG}
            color={theme.colors.nutrition.protein}
          />
          <Macro
            label="Carbs"
            grams={macros.carbsG}
            color={theme.colors.nutrition.carbohydrates}
          />
          <Macro
            label="Fat"
            grams={macros.fatG}
            color={theme.colors.nutrition.fat}
          />
        </View>
      </Card>

      {adjusting && (
        <View style={styles.editor}>
          <TextField
            label="Your own daily target (kcal)"
            testID="custom-kcal"
            value={custom}
            onChangeText={setCustom}
            keyboardType="number-pad"
            maxLength={4}
            error={
              customValid
                ? undefined
                : `Enter a whole number from ${MIN_CUSTOM_KCAL} to ${formatKcal(
                    MAX_CUSTOM_KCAL,
                  )}`
            }
          />
          {customValid && isBelowFloor(active, inputs.sex) && (
            <Banner
              tone="warning"
              message={`This is below the usual safe minimum of ${formatKcal(
                floor,
              )} kcal. You can keep it, but consider talking to a doctor or dietitian first.`}
            />
          )}
        </View>
      )}

      <View style={styles.notes}>
        <AppText variant="caption" color="secondary">
          Based on your height, weight, age, sex and activity.
          {suggestion.floorApplied && !adjusting
            ? ` We raised it to the safe minimum of ${formatKcal(floor)} kcal.`
            : ''}
        </AppText>
        <AppText variant="caption" color="secondary">
          This is an estimate, not medical advice. You can change it any time in
          Profile.
        </AppText>
      </View>
    </StepLayout>
  );
}

function Macro({
  label,
  grams,
  color,
}: {
  label: string;
  grams: number;
  color: string;
}) {
  return (
    <View
      style={styles.macro}
      accessible
      accessibilityLabel={`${label} ${grams} grams`}
    >
      <View style={[styles.dot, { backgroundColor: color }]} />
      <AppText variant="caption" color="secondary">
        {label}
      </AppText>
      <AppText variant="heading">{grams} g</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
  },
  macros: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    justifyContent: 'space-around',
    marginTop: theme.spacing.lg,
  },
  macro: {
    alignItems: 'center',
    gap: 2,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: theme.radius.pill,
  },
  editor: {
    gap: theme.spacing.md,
  },
  notes: {
    gap: theme.spacing.xs,
  },
});
