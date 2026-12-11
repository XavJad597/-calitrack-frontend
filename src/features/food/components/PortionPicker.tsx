import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { InlineError } from '../../../components/InlineError';
import { theme } from '../../../theme/theme';
import { formatQuantity } from '../../diary/format';
import { parseDecimal } from '../../onboarding/numbers';
import { plainUnitLabel } from '../nutrition';
import type { FoodBasis, Portion } from '../types';

type PortionPickerProps = {
  portions: Portion[];
  basis: FoodBasis;
  /** null = plain grams/ml. */
  unit: Portion | null;
  onUnitChange: (unit: Portion | null) => void;
  quantityText: string;
  onQuantityTextChange: (text: string) => void;
  error?: string;
};

const PORTION_STEP = 0.5;
const PLAIN_STEP = 10;

/** Unit chips (1 roti, serving, g/ml) and a quantity field with − / + buttons. */
export function PortionPicker({
  portions,
  basis,
  unit,
  onUnitChange,
  quantityText,
  onQuantityTextChange,
  error,
}: PortionPickerProps) {
  const step = unit ? PORTION_STEP : PLAIN_STEP;

  const stepBy = (direction: 1 | -1) => {
    const next =
      Math.round(((parseDecimal(quantityText) ?? 0) + direction * step) * 100) /
      100;
    if (next > 0) {
      onQuantityTextChange(formatQuantity(next));
    }
  };

  return (
    <View style={styles.container}>
      <View accessibilityRole="radiogroup" style={styles.chips}>
        {portions.map(portion => (
          <UnitChip
            key={portion.id}
            label={portion.label}
            selected={unit?.id === portion.id}
            onPress={() => onUnitChange(portion)}
          />
        ))}
        <UnitChip
          label={plainUnitLabel(basis)}
          selected={unit === null}
          onPress={() => onUnitChange(null)}
        />
      </View>

      <View style={styles.stepper}>
        <StepButton
          label="−"
          accessibilityLabel="Less"
          onPress={() => stepBy(-1)}
        />
        <TextInput
          accessibilityLabel="Quantity"
          value={quantityText}
          onChangeText={onQuantityTextChange}
          keyboardType="decimal-pad"
          selectTextOnFocus
          selectionColor={theme.colors.interactive.focus}
          style={[styles.input, error ? styles.inputInvalid : null]}
        />
        <StepButton
          label="+"
          accessibilityLabel="More"
          onPress={() => stepBy(1)}
        />
      </View>
      {error ? <InlineError message={error} /> : null}
    </View>
  );
}

function UnitChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <AppText variant="label">{label}</AppText>
    </Pressable>
  );
}

function StepButton({
  label,
  accessibilityLabel,
  onPress,
}: {
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [styles.stepButton, pressed && styles.pressed]}
    >
      <AppText variant="heading">{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  chip: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.pill,
    borderWidth: 1.5,
    borderColor: theme.colors.background.border,
    backgroundColor: theme.colors.background.surface,
  },
  chipSelected: {
    borderColor: theme.colors.brand.deep,
    backgroundColor: theme.colors.interactive.selected,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  stepButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.interactive.secondary,
  },
  pressed: {
    opacity: 0.85,
  },
  input: {
    flex: 1,
    minHeight: 48,
    textAlign: 'center',
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.background.border,
    backgroundColor: theme.colors.background.surface,
    color: theme.colors.text.primary,
    fontSize: theme.typography.heading.fontSize,
  },
  inputInvalid: {
    borderColor: theme.colors.status.error,
  },
});
