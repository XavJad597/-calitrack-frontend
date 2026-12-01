import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { theme } from '../../../theme/theme';

type StepLayoutProps = {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  /** Pinned at the bottom: the Continue button (and a secondary one on the last step). */
  actions: React.ReactNode;
};

/** Scrolling content with the action buttons pinned below it. */
export function StepLayout({
  title,
  subtitle,
  children,
  actions,
}: StepLayoutProps) {
  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.intro}>
          <AppText variant="title">{title}</AppText>
          {subtitle ? <AppText color="secondary">{subtitle}</AppText> : null}
        </View>
        {children}
      </ScrollView>
      <View style={styles.actions}>{actions}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {
    gap: theme.spacing.lg,
    paddingBottom: theme.spacing.lg,
  },
  intro: {
    gap: theme.spacing.sm,
  },
  actions: {
    gap: theme.spacing.sm,
    paddingTop: theme.spacing.md,
  },
});
