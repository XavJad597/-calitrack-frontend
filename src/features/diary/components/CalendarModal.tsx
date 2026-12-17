import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { theme } from '../../../theme/theme';
import { formatMonthTitle, monthGrid, parseDateKey } from '../dates';

type CalendarModalProps = {
  visible: boolean;
  selectedKey: string;
  todayKey: string;
  onSelect: (dateKey: string) => void;
  onClose: () => void;
  /** Days after this one cannot be chosen. */
  maxKey?: string;
};

const WEEKDAY_HEADERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** Month calendar (Monday first) to jump to any diary day. */
export function CalendarModal({
  visible,
  selectedKey,
  todayKey,
  onSelect,
  onClose,
  maxKey,
}: CalendarModalProps) {
  const selected = parseDateKey(selectedKey);
  const [shown, setShown] = useState({
    year: selected.getFullYear(),
    month: selected.getMonth(),
  });

  const moveMonth = (delta: number) => {
    const next = new Date(shown.year, shown.month + delta, 1);
    setShown({ year: next.getFullYear(), month: next.getMonth() });
  };

  // Reopening starts on the month of the selected day.
  const handleShow = () =>
    setShown({ year: selected.getFullYear(), month: selected.getMonth() });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onShow={handleShow}
      onRequestClose={onClose}
    >
      <View style={styles.center}>
        <Pressable
          accessibilityLabel="Close calendar"
          style={[StyleSheet.absoluteFill, styles.scrim]}
          onPress={onClose}
        />
        <View style={styles.card}>
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Previous month"
              hitSlop={8}
              onPress={() => moveMonth(-1)}
            >
              <AppText variant="heading">‹</AppText>
            </Pressable>
            <AppText variant="heading">
              {formatMonthTitle(shown.year, shown.month)}
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Next month"
              hitSlop={8}
              onPress={() => moveMonth(1)}
            >
              <AppText variant="heading">›</AppText>
            </Pressable>
          </View>

          <View style={styles.grid}>
            {WEEKDAY_HEADERS.map((letter, index) => (
              <View key={`weekday-${index}`} style={styles.cell}>
                <AppText variant="caption" color="secondary">
                  {letter}
                </AppText>
              </View>
            ))}
            {monthGrid(shown.year, shown.month).map((dateKey, index) => (
              <View key={dateKey ?? `blank-${index}`} style={styles.cell}>
                {dateKey && (
                  <DayCell
                    dateKey={dateKey}
                    selected={dateKey === selectedKey}
                    today={dateKey === todayKey}
                    onPress={() => onSelect(dateKey)}
                    disabled={maxKey !== undefined && dateKey > maxKey}
                  />
                )}
              </View>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

type DayCellProps = {
  dateKey: string;
  selected: boolean;
  today: boolean;
  onPress: () => void;
  disabled?: boolean;
};

function DayCell({
  dateKey,
  selected,
  today,
  onPress,
  disabled = false,
}: DayCellProps) {
  const dayNumber = parseDateKey(dateKey).getDate();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={dateKey}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.day,
        today && styles.today,
        selected && styles.selectedDay,
      ]}
    >
      <AppText
        variant="label"
        color={selected ? 'inverse' : disabled ? 'disabled' : 'primary'}
      >
        {dayNumber}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
  scrim: {
    backgroundColor: theme.colors.brand.charcoal,
    opacity: 0.4,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.background.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  day: {
    width: '85%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.pill,
  },
  today: {
    borderWidth: 1.5,
    borderColor: theme.colors.brand.deep,
  },
  selectedDay: {
    backgroundColor: theme.colors.brand.deep,
  },
});
