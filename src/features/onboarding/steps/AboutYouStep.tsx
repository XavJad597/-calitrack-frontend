import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { z } from 'zod';
import { AppText } from '../../../components/AppText';
import { Banner } from '../../../components/Banner';
import { Button } from '../../../components/Button';
import { InlineError } from '../../../components/InlineError';
import { OptionCard } from '../../../components/OptionCard';
import { TextField } from '../../../components/TextField';
import { theme } from '../../../theme/theme';
import { ageOn, MINIMUM_AGE, parseDateOfBirth } from '../dateOfBirth';
import { parseDecimal } from '../numbers';
import type { Sex } from '../types';
import { StepLayout } from './StepLayout';

const MIN_HEIGHT_CM = 100;
const MAX_HEIGHT_CM = 250;

const schema = z
  .object({
    sex: z.enum(['female', 'male'], { error: 'Choose one' }),
    day: z.string(),
    month: z.string(),
    year: z.string(),
    height: z
      .string()
      .min(1, 'Enter your height')
      .refine(value => {
        const n = parseDecimal(value);
        return n !== null && n >= MIN_HEIGHT_CM && n <= MAX_HEIGHT_CM;
      }, `Enter a height between ${MIN_HEIGHT_CM} and ${MAX_HEIGHT_CM} cm`),
  })
  .superRefine((values, ctx) => {
    const dob = parseDateOfBirth(
      values.day.trim(),
      values.month.trim(),
      values.year.trim(),
      new Date(),
    );
    if (!dob.ok) {
      ctx.addIssue({ code: 'custom', path: ['year'], message: dob.error });
    }
  });
type AboutYouForm = z.infer<typeof schema>;

export type AboutYouValues = {
  sex: Sex;
  dateOfBirth: string;
  heightCm: number;
};

type AboutYouStepProps = {
  defaults: Partial<AboutYouValues>;
  onContinue: (values: AboutYouValues) => void;
  /** Called instead of onContinue when the date of birth makes the user under 18. */
  onUnderage: () => void;
};

/** Step 2 – About you: sex, date of birth (18+), height. */
export function AboutYouStep({
  defaults,
  onContinue,
  onUnderage,
}: AboutYouStepProps) {
  const [dy = '', dm = '', dd = ''] = (defaults.dateOfBirth ?? '').split('-');
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<AboutYouForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      sex: defaults.sex,
      day: dd ? String(Number(dd)) : '',
      month: dm ? String(Number(dm)) : '',
      year: dy,
      height: defaults.heightCm !== undefined ? String(defaults.heightCm) : '',
    },
  });

  const submit = handleSubmit(values => {
    const dob = parseDateOfBirth(
      values.day.trim(),
      values.month.trim(),
      values.year.trim(),
      new Date(),
    );
    if (!dob.ok) {
      return; // the schema already reported it
    }
    if (ageOn(dob.iso, new Date()) < MINIMUM_AGE) {
      onUnderage();
      return;
    }
    onContinue({
      sex: values.sex,
      dateOfBirth: dob.iso,
      heightCm: parseDecimal(values.height) ?? 0,
    });
  });

  return (
    <StepLayout
      title="About you"
      actions={
        <Button title="Continue" testID="step-continue" onPress={submit} />
      }
    >
      <Banner
        tone="info"
        message="Why we ask: your sex, age and height are used to estimate how many calories you burn each day. Nothing else."
      />

      <Controller
        control={control}
        name="sex"
        render={({ field, fieldState }) => (
          <View style={styles.group}>
            <AppText variant="label">Sex</AppText>
            <OptionCard
              title="Female"
              selected={field.value === 'female'}
              onPress={() => field.onChange('female')}
            />
            <OptionCard
              title="Male"
              selected={field.value === 'male'}
              onPress={() => field.onChange('male')}
            />
            {fieldState.error && (
              <InlineError message={fieldState.error.message ?? 'Choose one'} />
            )}
          </View>
        )}
      />

      <View style={styles.group}>
        <AppText variant="label">Date of birth</AppText>
        <View style={styles.dob}>
          <Controller
            control={control}
            name="day"
            render={({ field }) => (
              <TextField
                label="Day"
                testID="dob-day"
                containerStyle={styles.dobSmall}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                keyboardType="number-pad"
                maxLength={2}
                placeholder="DD"
                invalid={!!errors.year}
              />
            )}
          />
          <Controller
            control={control}
            name="month"
            render={({ field }) => (
              <TextField
                label="Month"
                testID="dob-month"
                containerStyle={styles.dobSmall}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                keyboardType="number-pad"
                maxLength={2}
                placeholder="MM"
                invalid={!!errors.year}
              />
            )}
          />
          <Controller
            control={control}
            name="year"
            render={({ field }) => (
              <TextField
                label="Year"
                testID="dob-year"
                containerStyle={styles.dobYear}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                keyboardType="number-pad"
                maxLength={4}
                placeholder="YYYY"
                invalid={!!errors.year}
              />
            )}
          />
        </View>
        {errors.year?.message ? (
          <InlineError message={errors.year.message} />
        ) : null}
      </View>

      <Controller
        control={control}
        name="height"
        render={({ field, fieldState }) => (
          <TextField
            label="Height (cm)"
            testID="height"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            keyboardType="decimal-pad"
            placeholder="e.g. 170"
            returnKeyType="done"
            onSubmitEditing={() => submit()}
          />
        )}
      />
    </StepLayout>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: theme.spacing.sm,
  },
  dob: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  dobSmall: {
    flex: 1,
  },
  dobYear: {
    flex: 1.5,
  },
});
