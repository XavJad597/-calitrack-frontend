import React from 'react';
import { StyleSheet } from 'react-native';
import { AppText } from '../../../components/AppText';
import { Banner } from '../../../components/Banner';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { theme } from '../../../theme/theme';
import type { ScanPhase } from '../hooks/useBarcodeScan';

type ScanResultCardProps = {
  phase: Extract<ScanPhase, { kind: 'notFound' | 'error' }>;
  onAddProduct: () => void;
  onSearchInstead: () => void;
  onRetry: () => void;
  onScanAgain: () => void;
};

/** What the scanner shows when the lookup did not end in a product. */
export function ScanResultCard({
  phase,
  onAddProduct,
  onSearchInstead,
  onRetry,
  onScanAgain,
}: ScanResultCardProps) {
  if (phase.kind === 'error') {
    return (
      <Card style={styles.card}>
        <Banner tone="error" message={phase.message} />
        <Button title="Try again" onPress={onRetry} />
        <Button variant="text" title="Scan again" onPress={onScanAgain} />
      </Card>
    );
  }
  return (
    <Card style={styles.card}>
      <AppText variant="heading">Not in our database yet</AppText>
      <AppText color="secondary">
        Nobody has added {phase.code}. Add it once and everyone can scan it.
      </AppText>
      <Button title="Add this product" onPress={onAddProduct} />
      <Button
        variant="secondary"
        title="Search instead"
        onPress={onSearchInstead}
      />
      <Button variant="text" title="Scan again" onPress={onScanAgain} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: theme.spacing.md,
  },
});
