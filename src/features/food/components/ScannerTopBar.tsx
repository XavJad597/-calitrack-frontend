import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { theme } from '../../../theme/theme';

type ScannerTopBarProps = {
  torchOn: boolean;
  torchAvailable: boolean;
  onClose: () => void;
  onToggleTorch: () => void;
};

/** Close (×) left, torch toggle right. */
export function ScannerTopBar({
  torchOn,
  torchAvailable,
  onClose,
  onToggleTorch,
}: ScannerTopBarProps) {
  return (
    <View style={styles.bar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close scanner"
        hitSlop={theme.spacing.md}
        onPress={onClose}
        style={styles.target}
      >
        <AppText variant="title" color="inverse">
          ×
        </AppText>
      </Pressable>
      {torchAvailable ? (
        <Pressable
          accessibilityRole="switch"
          accessibilityLabel="Torch"
          accessibilityState={{ checked: torchOn }}
          hitSlop={theme.spacing.md}
          onPress={onToggleTorch}
          style={styles.target}
        >
          <AppText variant="label" color="inverse">
            {torchOn ? 'Torch on' : 'Torch off'}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.brand.charcoal,
  },
  target: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
