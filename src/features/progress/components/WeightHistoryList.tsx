import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { Card } from '../../../components/Card';
import { theme } from '../../../theme/theme';
import { SwipeToDeleteRow } from '../../diary/components/SwipeToDeleteRow';
import type { WeightEntry } from '../weightApi';
import { formatKg, formatWeighInDate } from '../weightStats';

type WeightHistoryListProps = {
  /** Newest first. */
  entries: WeightEntry[];
  todayKey: string;
  onDelete: (entry: WeightEntry) => void;
};

/** Every weigh-in, newest first; swipe a row to delete it. */
export function WeightHistoryList({
  entries,
  todayKey,
  onDelete,
}: WeightHistoryListProps) {
  return (
    <View style={styles.section}>
      <AppText variant="heading">History</AppText>
      <Card style={styles.list}>
        {entries.map((entry, index) => {
          const date = formatWeighInDate(entry.measuredOn, todayKey);
          return (
            <SwipeToDeleteRow
              key={entry.id}
              label={`weigh-in of ${formatKg(entry.weightKg)} kg on ${date}`}
              onDelete={() => onDelete(entry)}
            >
              <View style={[styles.row, index > 0 && styles.divider]}>
                <View style={styles.date}>
                  <AppText>{date}</AppText>
                  {entry.note ? (
                    <AppText variant="caption" color="secondary">
                      {entry.note}
                    </AppText>
                  ) : null}
                </View>
                <AppText variant="label">{formatKg(entry.weightKg)} kg</AppText>
              </View>
            </SwipeToDeleteRow>
          );
        })}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: theme.spacing.sm,
  },
  list: {
    padding: 0,
    gap: 0,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
  },
  divider: {
    borderTopWidth: StyleSheet.hairlineWidth * 2,
    borderTopColor: theme.colors.background.border,
  },
  date: {
    flex: 1,
    gap: 2,
  },
});
