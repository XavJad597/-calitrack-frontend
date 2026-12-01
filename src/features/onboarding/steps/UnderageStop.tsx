import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { theme } from '../../../theme/theme';

type UnderageStopProps = {
  onChangeDate: () => void;
  onBackToLogin: () => void;
};

/** Friendly stop when the date of birth makes the user younger than 18 (F1). */
export function UnderageStop({
  onChangeDate,
  onBackToLogin,
}: UnderageStopProps) {
  return (
    <View style={styles.root}>
      <Card tone="secondary" style={styles.card}>
        <AppText variant="title">CaliTrack is for adults 18+ for now.</AppText>
        <AppText color="secondary">
          Calorie targets are different for growing bodies, so we do not offer
          them yet. Thank you for understanding. If you entered the wrong date
          of birth, you can fix it.
        </AppText>
      </Card>
      <View style={styles.actions}>
        <Button title="Change date of birth" onPress={onChangeDate} />
        <Button variant="text" title="Back to login" onPress={onBackToLogin} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'space-between',
  },
  card: {
    gap: theme.spacing.md,
    padding: theme.spacing.xl,
  },
  actions: {
    gap: theme.spacing.sm,
  },
});
