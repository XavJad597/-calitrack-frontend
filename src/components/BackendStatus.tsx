import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { getHealth } from '../api/health';
import { env } from '../config/env';
import { theme } from '../theme/theme';
import { AppText } from './AppText';

/** Dev helper: shows whether the app can reach the Spring Boot API. */
export function BackendStatus() {
  const { data, isPending, isError } = useQuery({
    queryKey: ['health'],
    queryFn: getHealth,
    retry: false,
  });

  const up = data?.status === 'UP';
  const label = isPending
    ? 'checking…'
    : isError
    ? 'unreachable'
    : data?.status ?? 'unknown';
  const dotColor = isPending
    ? theme.colors.text.disabled
    : up
    ? theme.colors.status.success
    : theme.colors.status.error;

  return (
    <View style={styles.row}>
      <View style={[styles.dot, { backgroundColor: dotColor }]} />
      <AppText variant="caption" color="secondary">
        Backend {env.apiBaseUrl}: {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
