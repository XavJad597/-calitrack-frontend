import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { theme } from '../../../theme/theme';
import { describeChange, formatKg, type WeightSummary } from '../weightStats';

type CurrentWeightCardProps = {
  summary: WeightSummary;
  onAddWeight: () => void;
};

/** Latest weight, the change since the first weigh-in (neutral text), and the one primary button. */
export function CurrentWeightCard({
  summary,
  onAddWeight,
}: CurrentWeightCardProps) {
  const change = describeChange(summary);
  return (
    <Card>
      <AppText variant="label" color="secondary">
        Current weight
      </AppText>
      <View
        accessible
        accessibilityLabel={`${formatKg(
          summary.currentKg,
        )} kilograms. ${change}`}
        style={styles.value}
      >
        <AppText variant="display">{formatKg(summary.currentKg)}</AppText>
        <AppText variant="heading" color="secondary">
          kg
        </AppText>
      </View>
      <AppText color="secondary">{change}</AppText>
      <Button title="Add weight" onPress={onAddWeight} style={styles.button} />
    </Card>
  );
}

const styles = StyleSheet.create({
  value: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: theme.spacing.sm,
  },
  button: {
    marginTop: theme.spacing.sm,
  },
});
