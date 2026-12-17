import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { theme } from '../../../theme/theme';
import { BMI_BANDS, bmiBandOf, bmiScalePosition, bmiScaleShares } from '../bmi';

const BAR_HEIGHT = 12;
const MARKER_SIZE = 20;

/**
 * Bar with the WHO bands and a marker at the BMI. The legend under it names every band with its
 * values, so the band is never told by colour alone.
 */
export function BmiScale({ bmi }: { bmi: number }) {
  const current = bmiBandOf(bmi);
  const shares = bmiScaleShares();

  return (
    <View style={styles.root}>
      <View
        accessible
        accessibilityLabel={`BMI ${bmi.toFixed(1)}, ${current.label}`}
        style={styles.barArea}
      >
        <View style={styles.bar}>
          {shares.map(({ band, share }, index) => (
            <View
              key={band.id}
              style={[
                { flex: share },
                band.id === current.id ? styles.currentBand : styles.band,
                index < shares.length - 1 && styles.separator,
              ]}
            />
          ))}
        </View>
        <View
          style={[styles.marker, { left: `${bmiScalePosition(bmi) * 100}%` }]}
        />
      </View>

      <View style={styles.legend}>
        {BMI_BANDS.map(band => {
          const isCurrent = band.id === current.id;
          return (
            <View
              key={band.id}
              accessible
              accessibilityState={{ selected: isCurrent }}
              style={styles.legendRow}
            >
              <View
                style={[
                  styles.swatch,
                  isCurrent ? styles.currentBand : styles.band,
                ]}
              />
              <AppText
                variant={isCurrent ? 'label' : 'body'}
                style={styles.legendLabel}
              >
                {band.label}
              </AppText>
              <AppText variant={isCurrent ? 'label' : 'body'} color="secondary">
                {band.range}
              </AppText>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: theme.spacing.md,
  },
  barArea: {
    height: MARKER_SIZE,
    justifyContent: 'center',
  },
  bar: {
    flexDirection: 'row',
    height: BAR_HEIGHT,
    borderRadius: theme.radius.pill,
    overflow: 'hidden',
  },
  band: {
    backgroundColor: theme.colors.nutrition.track,
  },
  currentBand: {
    backgroundColor: theme.colors.brand.deep,
  },
  // Part of each segment's own width, so the marker position stays exact.
  separator: {
    borderRightWidth: 2,
    borderRightColor: theme.colors.background.surface,
  },
  marker: {
    position: 'absolute',
    width: MARKER_SIZE,
    height: MARKER_SIZE,
    marginLeft: -MARKER_SIZE / 2,
    borderRadius: theme.radius.pill,
    borderWidth: 3,
    borderColor: theme.colors.background.surface,
    backgroundColor: theme.colors.brand.charcoal,
  },
  legend: {
    gap: theme.spacing.xs,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    minHeight: 28,
  },
  swatch: {
    width: 12,
    height: 12,
    borderRadius: 3,
  },
  legendLabel: {
    flex: 1,
  },
});
