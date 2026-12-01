import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '../../../components/Button';
import { OptionCard } from '../../../components/OptionCard';
import { theme } from '../../../theme/theme';
import { StepLayout } from './StepLayout';

type Option<T extends string> = {
  id: T;
  title: string;
  description: string;
};

type ChoiceStepProps<T extends string> = {
  title: string;
  subtitle?: string;
  options: readonly Option<T>[];
  selected: T | undefined;
  onSelect: (id: T) => void;
  onContinue: () => void;
};

/** Steps 4 (activity) and 5 (objective): pick one card, Continue stays disabled until chosen. */
export function ChoiceStep<T extends string>({
  title,
  subtitle,
  options,
  selected,
  onSelect,
  onContinue,
}: ChoiceStepProps<T>) {
  return (
    <StepLayout
      title={title}
      subtitle={subtitle}
      actions={
        <Button
          title="Continue"
          testID="step-continue"
          disabled={selected === undefined}
          onPress={onContinue}
        />
      }
    >
      <View accessibilityRole="radiogroup" style={styles.list}>
        {options.map(option => (
          <OptionCard
            key={option.id}
            testID={`option-${option.id}`}
            title={option.title}
            description={option.description}
            selected={selected === option.id}
            onPress={() => onSelect(option.id)}
          />
        ))}
      </View>
    </StepLayout>
  );
}

const styles = StyleSheet.create({
  list: { gap: theme.spacing.md },
});
