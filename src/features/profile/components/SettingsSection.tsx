import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { Card } from '../../../components/Card';
import { theme } from '../../../theme/theme';

type SettingsSectionProps = {
  title: string;
  children: React.ReactNode;
};

/** A titled card whose rows are separated by hairlines. */
export function SettingsSection({ title, children }: SettingsSectionProps) {
  const rows = React.Children.toArray(children);
  return (
    <View style={styles.section}>
      <AppText variant="label" color="secondary">
        {title}
      </AppText>
      <Card style={styles.card}>
        {rows.map((row, index) => (
          <React.Fragment key={index}>
            {index > 0 ? <View style={styles.divider} /> : null}
            {row}
          </React.Fragment>
        ))}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: theme.spacing.sm,
  },
  card: {
    padding: 0,
    gap: 0,
    overflow: 'hidden',
  },
  divider: {
    height: StyleSheet.hairlineWidth * 2,
    backgroundColor: theme.colors.background.border,
  },
});
