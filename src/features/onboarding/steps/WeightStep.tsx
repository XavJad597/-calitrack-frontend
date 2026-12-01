import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, TextInput, View } from 'react-native';
import { z } from 'zod';
import { AppText } from '../../../components/AppText';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { InlineError } from '../../../components/InlineError';
import { theme } from '../../../theme/theme';
import { parseDecimal } from '../numbers';
import { StepLayout } from './StepLayout';

const MIN_KG = 30;
const MAX_KG = 300;

const schema = z.object({
  weight: z
    .string()
    .min(1, 'Enter your weight')
    .refine(
      value => /^\d{1,3}([.,]\d)?$/.test(value.trim()),
      'Use at most one decimal, e.g. 72.5',
    )
    .refine(value => {
      const n = parseDecimal(value);
      return n !== null && n >= MIN_KG && n <= MAX_KG;
    }, `Enter a weight between ${MIN_KG} and ${MAX_KG} kg`),
});
type WeightForm = z.infer<typeof schema>;

type WeightStepProps = {
  defaultWeightKg?: number;
  onContinue: (weightKg: number) => void;
};

/** Step 3 – Current weight: large number input. */
export function WeightStep({ defaultWeightKg, onContinue }: WeightStepProps) {
  const { control, handleSubmit } = useForm<WeightForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      weight: defaultWeightKg !== undefined ? String(defaultWeightKg) : '',
    },
  });
  const submit = handleSubmit(values => {
    const kg = parseDecimal(values.weight);
    if (kg !== null) {
      onContinue(Math.round(kg * 10) / 10);
    }
  });

  return (
    <StepLayout
      title="Your current weight"
      subtitle="You can update it any time in Progress."
      actions={
        <Button title="Continue" testID="step-continue" onPress={submit} />
      }
    >
      <Controller
        control={control}
        name="weight"
        render={({ field, fieldState }) => (
          <View>
            <Card style={styles.card}>
              <TextInput
                testID="weight"
                accessibilityLabel="Current weight in kilograms"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                keyboardType="decimal-pad"
                placeholder="0.0"
                placeholderTextColor={theme.colors.text.disabled}
                selectionColor={theme.colors.interactive.focus}
                autoFocus
                maxLength={5}
                style={styles.input}
                returnKeyType="done"
                onSubmitEditing={() => submit()}
              />
              <AppText variant="heading" color="secondary">
                kg
              </AppText>
            </Card>
            {fieldState.error && (
              <InlineError message={fieldState.error.message ?? 'Invalid'} />
            )}
          </View>
        )}
      />
    </StepLayout>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.xl,
  },
  input: {
    minWidth: 120,
    textAlign: 'center',
    fontSize: 48,
    fontWeight: '700',
    color: theme.colors.text.primary,
    padding: 0,
  },
});
