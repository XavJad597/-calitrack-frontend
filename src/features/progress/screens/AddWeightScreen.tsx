import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, TextInput, View } from 'react-native';
import { describeError, fieldErrorsOf } from '../../../api/describeError';
import { AppText } from '../../../components/AppText';
import { Banner } from '../../../components/Banner';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { InlineError } from '../../../components/InlineError';
import { Screen } from '../../../components/Screen';
import { useSnackbar } from '../../../components/SnackbarProvider';
import { TextField } from '../../../components/TextField';
import type { RootStackParamList } from '../../../navigation/types';
import { theme } from '../../../theme/theme';
import { CalendarModal } from '../../diary/components/CalendarModal';
import { describeDay } from '../../diary/dates';
import { useTodayKey } from '../../diary/useTodayKey';
import {
  addWeightSchema,
  emptyAddWeightForm,
  MAX_NOTE_LENGTH,
  toNewWeight,
  type AddWeightForm,
} from '../addWeightForm';
import { WeighInDateRow } from '../components/WeighInDateRow';
import { useAddWeight } from '../queries';

type Navigation = NativeStackNavigationProp<RootStackParamList, 'AddWeight'>;

/** S10 sheet – Add weight: kg (one decimal), day (default today), optional note. */
export function AddWeightScreen() {
  const navigation = useNavigation<Navigation>();
  const snackbar = useSnackbar();
  const todayKey = useTodayKey();
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const addWeight = useAddWeight();
  const date = pickedDate ?? todayKey;

  const { control, handleSubmit } = useForm<AddWeightForm>({
    resolver: zodResolver(addWeightSchema),
    defaultValues: emptyAddWeightForm,
  });

  const submit = handleSubmit(values =>
    addWeight.mutate(toNewWeight(values, date), {
      onSuccess: () => {
        snackbar.show({ message: 'Weight saved' });
        navigation.goBack();
      },
    }),
  );

  // A validation error from the server names the field; its message is more useful than "Validation failed".
  const serverMessage = addWeight.error
    ? Object.values(fieldErrorsOf(addWeight.error))[0] ??
      describeError(addWeight.error)
    : null;

  return (
    <Screen scroll edges={['top', 'bottom']}>
      <View style={styles.header}>
        <AppText variant="title" style={styles.title}>
          Add weight
        </AppText>
        <Button
          variant="text"
          title="Close"
          onPress={() => navigation.goBack()}
        />
      </View>

      {serverMessage ? <Banner tone="error" message={serverMessage} /> : null}

      <Controller
        control={control}
        name="weight"
        render={({ field, fieldState }) => (
          <View>
            <Card style={styles.weightCard}>
              <TextInput
                testID="weight-input"
                accessibilityLabel="Weight in kilograms"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                keyboardType="decimal-pad"
                placeholder="0.0"
                placeholderTextColor={theme.colors.text.disabled}
                selectionColor={theme.colors.interactive.focus}
                autoFocus
                maxLength={5}
                style={styles.weightInput}
                returnKeyType="done"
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

      <WeighInDateRow
        dayLabel={describeDay(date, todayKey)}
        onPress={() => setCalendarOpen(true)}
      />

      <Controller
        control={control}
        name="note"
        render={({ field, fieldState }) => (
          <TextField
            label="Note (optional)"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            maxLength={MAX_NOTE_LENGTH}
            placeholder="After a run, before breakfast…"
          />
        )}
      />

      <Button
        title="Save"
        testID="save-weight"
        onPress={submit}
        loading={addWeight.isPending}
      />

      <CalendarModal
        visible={calendarOpen}
        selectedKey={date}
        todayKey={todayKey}
        maxKey={todayKey}
        onSelect={selected => {
          setPickedDate(selected);
          setCalendarOpen(false);
        }}
        onClose={() => setCalendarOpen(false)}
      />
    </Screen>
  );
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
  weightCard: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.xl,
  },
  weightInput: {
    minWidth: 120,
    textAlign: 'center',
    fontSize: 48,
    fontWeight: '700',
    color: theme.colors.text.primary,
    padding: 0,
  },
});
