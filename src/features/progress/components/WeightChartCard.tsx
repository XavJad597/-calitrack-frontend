import React, { useMemo, useState } from 'react';
import { AppText } from '../../../components/AppText';
import { Card } from '../../../components/Card';
import { SegmentedControl } from '../../../components/SegmentedControl';
import { chartSeries, type ChartRange } from '../weightStats';
import type { WeightEntry } from '../weightApi';
import { WeightLineChart } from './WeightLineChart';

type WeightChartCardProps = {
  /** Newest first, as the API returns them. */
  entries: WeightEntry[];
  todayKey: string;
};

/** Line chart with a 30 days / All toggle; with a single weigh-in only the hint shows (spec S10). */
export function WeightChartCard({ entries, todayKey }: WeightChartCardProps) {
  const [range, setRange] = useState<ChartRange>('30d');
  const points = useMemo(
    () => chartSeries(entries, range, todayKey),
    [entries, range, todayKey],
  );

  if (entries.length < 2) {
    return (
      <Card>
        <AppText variant="heading">Weight</AppText>
        <AppText color="secondary">
          Add another weigh-in to see your progress.
        </AppText>
      </Card>
    );
  }

  return (
    <Card>
      <AppText variant="heading">Weight</AppText>
      <SegmentedControl
        value={range}
        onChange={setRange}
        options={[
          { value: '30d', label: '30 days' },
          { value: 'all', label: 'All' },
        ]}
      />
      {points.length >= 2 ? (
        <WeightLineChart points={points} todayKey={todayKey} />
      ) : (
        <AppText color="secondary">
          {range === '30d'
            ? 'Not enough weigh-ins in the last 30 days. Choose All to see everything.'
            : 'Weigh in on another day to see your line.'}
        </AppText>
      )}
    </Card>
  );
}
