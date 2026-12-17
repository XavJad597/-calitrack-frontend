import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';
import { AppText } from '../../../components/AppText';
import { theme } from '../../../theme/theme';
import {
  formatKg,
  formatWeighInDate,
  plotPoints,
  type ChartPoint,
} from '../weightStats';

const HEIGHT = 160;
const PADDING = 14;
const LABEL_WIDTH = 44;
// Half a caption line, so a label is centred on the line it names.
const HALF_LABEL_HEIGHT = 9;

type WeightLineChartProps = {
  /** Oldest first, at least two points. */
  points: ChartPoint[];
  todayKey: string;
};

/** Weight over time: a line with a dot per day, the heaviest and lightest weight on the left. */
export function WeightLineChart({ points, todayKey }: WeightLineChartProps) {
  const [width, setWidth] = useState(0);
  const plotted = useMemo(
    () => plotPoints(points, width, HEIGHT, PADDING),
    [points, width],
  );

  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last) {
    return null;
  }

  const weights = points.map(point => point.weightKg);
  const heaviest = Math.max(...weights);
  const lightest = Math.min(...weights);
  const flat = heaviest === lightest;
  const topY = Math.min(...plotted.map(point => point.y));
  const bottomY = Math.max(...plotted.map(point => point.y));

  return (
    <View
      accessible
      accessibilityLabel={`Weight chart: ${formatKg(
        first.weightKg,
      )} kilograms on ${formatWeighInDate(first.dateKey, todayKey)}, ${formatKg(
        last.weightKg,
      )} kilograms on ${formatWeighInDate(last.dateKey, todayKey)}`}
    >
      <View style={styles.plotRow}>
        <View style={[styles.yLabels, flat && styles.yLabelsFlat]}>
          <AppText variant="caption" color="secondary">
            {formatKg(heaviest)}
          </AppText>
          {!flat && (
            <AppText variant="caption" color="secondary">
              {formatKg(lightest)}
            </AppText>
          )}
        </View>
        <View
          style={styles.plot}
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
          onLayout={event => setWidth(event.nativeEvent.layout.width)}
        >
          {width > 0 && (
            <Svg width={width} height={HEIGHT}>
              <Line
                x1={PADDING}
                x2={width - PADDING}
                y1={topY}
                y2={topY}
                stroke={theme.colors.background.border}
                strokeWidth={1}
              />
              {!flat && (
                <Line
                  x1={PADDING}
                  x2={width - PADDING}
                  y1={bottomY}
                  y2={bottomY}
                  stroke={theme.colors.background.border}
                  strokeWidth={1}
                />
              )}
              <Polyline
                points={plotted.map(point => `${point.x},${point.y}`).join(' ')}
                fill="none"
                stroke={theme.colors.brand.deep}
                strokeWidth={2.5}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {plotted.map(point => (
                <Circle
                  key={point.dateKey}
                  cx={point.x}
                  cy={point.y}
                  r={4}
                  fill={theme.colors.brand.deep}
                  stroke={theme.colors.background.surface}
                  strokeWidth={2}
                />
              ))}
            </Svg>
          )}
        </View>
      </View>
      <View style={styles.xLabels}>
        <AppText variant="caption" color="secondary">
          {formatWeighInDate(first.dateKey, todayKey)}
        </AppText>
        <AppText variant="caption" color="secondary">
          {formatWeighInDate(last.dateKey, todayKey)}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  plotRow: {
    flexDirection: 'row',
  },
  yLabels: {
    width: LABEL_WIDTH,
    height: HEIGHT,
    justifyContent: 'space-between',
    paddingVertical: PADDING - HALF_LABEL_HEIGHT,
  },
  yLabelsFlat: {
    justifyContent: 'center',
  },
  plot: {
    flex: 1,
    height: HEIGHT,
  },
  xLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: LABEL_WIDTH,
  },
});
