import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { theme } from '../theme/theme';
import { AppText } from './AppText';

type OptionCardProps = {
  title: string;
  description?: string;
  selected: boolean;
  onPress: () => void;
  testID?: string;
};

/** Selectable card (radio behaviour): activity level, objective, sex. */
export function OptionCard({
  title,
  description,
  selected,
  onPress,
  testID,
}: OptionCardProps) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        selected && styles.selected,
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected && <View style={styles.dot} />}
      </View>
      <View style={styles.texts}>
        <AppText variant="label">{title}</AppText>
        {description ? (
          <AppText variant="caption" color="secondary">
            {description}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.lg,
    borderWidth: 1.5,
    borderColor: theme.colors.background.border,
    backgroundColor: theme.colors.background.surface,
  },
  selected: {
    borderColor: theme.colors.brand.deep,
    backgroundColor: theme.colors.interactive.selected,
  },
  pressed: {
    opacity: 0.85,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: theme.radius.pill,
    borderWidth: 1.5,
    borderColor: theme.colors.text.disabled,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: theme.colors.brand.deep,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.brand.deep,
  },
  texts: {
    flex: 1,
    gap: 2,
  },
});
