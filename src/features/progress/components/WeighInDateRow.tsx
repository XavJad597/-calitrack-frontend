import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { theme } from '../../../theme/theme';

type WeighInDateRowProps = {
  /** "Today", "Yesterday" or "Tue 15 Dec". */
  dayLabel: string;
  onPress: () => void;
};

/** Looks like a text field; opens the calendar. */
export function WeighInDateRow({ dayLabel, onPress }: WeighInDateRowProps) {
  return (
    <View>
      <AppText variant="label" style={styles.label}>
        Date
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Date: ${dayLabel}. Change date`}
        onPress={onPress}
        style={styles.field}
      >
        <AppText>{dayLabel}</AppText>
        <AppText variant="label" color="secondary">
          Change
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: theme.spacing.xs,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.background.border,
    backgroundColor: theme.colors.background.surface,
  },
});
