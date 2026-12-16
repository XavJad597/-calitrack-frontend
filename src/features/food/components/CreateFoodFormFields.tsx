import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { Controller, useForm, type Control } from 'react-hook-form';
import { StyleSheet, Switch, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { SegmentedControl } from '../../../components/SegmentedControl';
import { TextField } from '../../../components/TextField';
import { theme } from '../../../theme/theme';
import {
  createFoodSchema,
  emptyCreateFoodForm,
  toCreateFoodRequest,
  type CreateFoodForm,
  type CreateFoodRequest,
} from '../createFoodForm';
import { plainUnitLabel } from '../nutrition';

type CreateFoodFormFieldsProps = {
  initialName?: string;
  /** Set when the product was scanned: shown read-only, and the food is always shared. */
  barcode?: string;
  saving: boolean;
  onSubmit: (request: CreateFoodRequest) => void;
};

/** The S09 form: name, nutrition per 100 g/ml, optional portions, optional sharing. */
export function CreateFoodFormFields({
  initialName = '',
  barcode,
  saving,
  onSubmit,
}: CreateFoodFormFieldsProps) {
  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CreateFoodForm>({
    resolver: zodResolver(createFoodSchema),
    defaultValues: { ...emptyCreateFoodForm, name: initialName },
  });
  const unit = plainUnitLabel(watch('basis'));

  const submit = handleSubmit(values =>
    onSubmit(toCreateFoodRequest(values, barcode)),
  );

  return (
    <View style={styles.form}>
      {barcode ? (
        <TextField
          label="Barcode"
          value={barcode}
          editable={false}
          containerStyle={styles.readOnly}
        />
      ) : null}

      <Field
        control={control}
        name="name"
        label="Name"
        error={errors.name?.message}
        placeholder="Roti kip"
      />
      <Field
        control={control}
        name="brand"
        label="Brand (optional)"
        error={errors.brand?.message}
      />

      <View style={styles.group}>
        <AppText variant="label">Nutrition is given per</AppText>
        <Controller
          control={control}
          name="basis"
          render={({ field }) => (
            <SegmentedControl
              value={field.value}
              onChange={field.onChange}
              options={[
                { value: 'G', label: '100 g' },
                { value: 'ML', label: '100 ml' },
              ]}
            />
          )}
        />
      </View>

      <Field
        control={control}
        name="kcal"
        label={`Calories per 100 ${unit}`}
        error={errors.kcal?.message}
        keyboardType="decimal-pad"
        placeholder="kcal"
      />
      <View style={styles.row}>
        <Field
          control={control}
          name="protein"
          label="Protein (g)"
          error={errors.protein?.message}
          keyboardType="decimal-pad"
          containerStyle={styles.third}
        />
        <Field
          control={control}
          name="carbs"
          label="Carbs (g)"
          error={errors.carbs?.message}
          keyboardType="decimal-pad"
          containerStyle={styles.third}
        />
        <Field
          control={control}
          name="fat"
          label="Fat (g)"
          error={errors.fat?.message}
          keyboardType="decimal-pad"
          containerStyle={styles.third}
        />
      </View>

      <PortionRow
        control={control}
        title="Serving size (optional)"
        labelName="servingLabel"
        amountName="servingAmount"
        labelPlaceholder="1 pack"
        labelError={errors.servingLabel?.message}
        amountError={errors.servingAmount?.message}
        unit={unit}
      />
      <PortionRow
        control={control}
        title="Local portion (optional)"
        labelName="portionLabel"
        amountName="portionAmount"
        labelPlaceholder="1 roti"
        labelError={errors.portionLabel?.message}
        amountError={errors.portionAmount?.message}
        unit={unit}
      />

      {!barcode && (
        <Card>
          <Controller
            control={control}
            name="share"
            render={({ field }) => (
              <View style={styles.shareRow}>
                <View style={styles.shareText}>
                  <AppText variant="label">Share with the community</AppText>
                  <AppText variant="caption" color="secondary">
                    Everyone can find and log it, shown as community,
                    unverified.
                  </AppText>
                </View>
                <Switch
                  accessibilityLabel="Share with the community"
                  value={field.value}
                  onValueChange={field.onChange}
                  trackColor={{
                    false: theme.colors.background.border,
                    true: theme.colors.brand.soft,
                  }}
                  thumbColor={theme.colors.background.surface}
                />
              </View>
            )}
          />
        </Card>
      )}

      <Button title="Save & add" onPress={submit} loading={saving} />
    </View>
  );
}

type FieldName = keyof CreateFoodForm;

type FieldProps = {
  control: Control<CreateFoodForm>;
  name: Exclude<FieldName, 'basis' | 'share'>;
  label: string;
  error?: string;
  placeholder?: string;
  keyboardType?: 'decimal-pad';
  containerStyle?: object;
};

function Field({
  control,
  name,
  label,
  error,
  placeholder,
  keyboardType,
  containerStyle,
}: FieldProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <TextField
          label={label}
          value={field.value}
          onChangeText={field.onChange}
          onBlur={field.onBlur}
          error={error}
          placeholder={placeholder}
          keyboardType={keyboardType}
          containerStyle={containerStyle}
        />
      )}
    />
  );
}

type PortionRowProps = {
  control: Control<CreateFoodForm>;
  title: string;
  labelName: 'servingLabel' | 'portionLabel';
  amountName: 'servingAmount' | 'portionAmount';
  labelPlaceholder: string;
  labelError?: string;
  amountError?: string;
  unit: string;
};

/** "1 roti" = 250 g: a name and what it weighs. */
function PortionRow({
  control,
  title,
  labelName,
  amountName,
  labelPlaceholder,
  labelError,
  amountError,
  unit,
}: PortionRowProps) {
  return (
    <View style={styles.group}>
      <AppText variant="label">{title}</AppText>
      <View style={styles.row}>
        <Field
          control={control}
          name={labelName}
          label="Name"
          placeholder={labelPlaceholder}
          error={labelError}
          containerStyle={styles.wide}
        />
        <Field
          control={control}
          name={amountName}
          label={`Amount (${unit})`}
          keyboardType="decimal-pad"
          error={amountError}
          containerStyle={styles.narrow}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: theme.spacing.lg,
  },
  group: {
    gap: theme.spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.md,
  },
  third: {
    flex: 1,
  },
  wide: {
    flex: 2,
  },
  narrow: {
    flex: 1,
  },
  readOnly: {
    opacity: 0.7,
  },
  shareRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  shareText: {
    flex: 1,
    gap: 2,
  },
});
