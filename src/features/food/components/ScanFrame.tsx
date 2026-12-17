import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { theme } from '../../../theme/theme';
import type { ScanPhase } from '../hooks/useBarcodeScan';

const FRAME_COLOR: Record<ScanPhase['kind'], string> = {
  scanning: theme.colors.text.inverse,
  looking: theme.colors.status.success,
  notFound: theme.colors.status.success,
  error: theme.colors.status.error,
};

const HINT: Record<ScanPhase['kind'], string> = {
  scanning: 'Point at the barcode',
  looking: 'Looking up…',
  notFound: 'Barcode read',
  error: "Couldn't look that up",
};

/** Centre frame; turns green once a code is read. */
export function ScanFrame({ phase }: { phase: ScanPhase }) {
  return (
    <View style={styles.wrapper} pointerEvents="none">
      <View style={[styles.frame, { borderColor: FRAME_COLOR[phase.kind] }]} />
      <AppText
        variant="label"
        color="inverse"
        style={styles.hint}
        accessibilityLiveRegion="polite"
      >
        {HINT[phase.kind]}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.lg,
  },
  frame: {
    width: 280,
    height: 160,
    borderWidth: 3,
    borderRadius: theme.radius.lg,
  },
  hint: {
    textAlign: 'center',
  },
});
