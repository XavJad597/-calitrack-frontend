import type { WeightEntry } from '../src/features/progress/weightApi';
import {
  chartSeries,
  daysBetween,
  describeChange,
  formatKg,
  formatWeighInDate,
  plotPoints,
  summarizeWeights,
} from '../src/features/progress/weightStats';

const entry = (
  id: number,
  measuredOn: string,
  weightKg: number,
): WeightEntry => ({
  id,
  measuredOn,
  weightKg,
  note: null,
});

describe('summarizeWeights', () => {
  it('takes the newest as current, the oldest as start, and the difference', () => {
    const summary = summarizeWeights([
      entry(3, '2026-12-10', 70.6),
      entry(2, '2026-12-05', 71.2),
      entry(1, '2026-12-01', 72.0),
    ]);

    // 70.6 - 72.0 = -1.4 (rounded, no float noise)
    expect(summary).toEqual({
      currentKg: 70.6,
      startKg: 72,
      changeKg: -1.4,
      weighInCount: 3,
    });
  });

  it('is null without weigh-ins', () => {
    expect(summarizeWeights([])).toBeNull();
  });
});

describe('describeChange', () => {
  const summary = (changeKg: number, weighInCount = 2) => ({
    currentKg: 70,
    startKg: 70 - changeKg,
    changeKg,
    weighInCount,
  });

  it('uses neutral wording and a real minus sign', () => {
    expect(describeChange(summary(-1.4))).toBe('−1.4 kg since you started');
    expect(describeChange(summary(0.5))).toBe('+0.5 kg since you started');
    expect(describeChange(summary(0))).toBe('No change since you started');
  });

  it('does not call a single weigh-in a change', () => {
    expect(describeChange(summary(0, 1))).toBe('Your first weigh-in');
  });
});

describe('formatting', () => {
  it('always shows one decimal', () => {
    expect(formatKg(72)).toBe('72.0');
    expect(formatKg(70.6)).toBe('70.6');
  });

  it('adds the year only outside the current year', () => {
    expect(formatWeighInDate('2026-12-17', '2026-12-20')).toBe('Thu 17 Dec');
    expect(formatWeighInDate('2025-11-03', '2026-12-20')).toBe(
      'Mon 3 Nov 2025',
    );
  });

  it('counts whole days between two dates', () => {
    expect(daysBetween('2026-12-01', '2026-12-17')).toBe(16);
    expect(daysBetween('2026-12-17', '2026-12-17')).toBe(0);
    expect(daysBetween('2026-03-01', '2026-04-01')).toBe(31);
  });
});

describe('chartSeries', () => {
  const newestFirst = [
    entry(9, '2026-12-17', 70.0),
    entry(8, '2026-12-17', 70.4),
    entry(7, '2026-12-01', 71.0),
    entry(6, '2026-11-18', 71.5),
    entry(5, '2026-11-17', 72.0),
  ];

  it('keeps the last 30 days (today + 29 before), oldest first, one point per day', () => {
    expect(chartSeries(newestFirst, '30d', '2026-12-17')).toEqual([
      { dateKey: '2026-11-18', weightKg: 71.5 },
      { dateKey: '2026-12-01', weightKg: 71.0 },
      { dateKey: '2026-12-17', weightKg: 70.0 },
    ]);
  });

  it('keeps everything for "all"', () => {
    expect(chartSeries(newestFirst, 'all', '2026-12-17')).toHaveLength(4);
  });
});

describe('plotPoints', () => {
  const series = [
    { dateKey: '2026-12-01', weightKg: 72 },
    { dateKey: '2026-12-11', weightKg: 70 },
    { dateKey: '2026-12-21', weightKg: 68 },
  ];

  it('spreads x over the real dates and puts the heaviest weight on top', () => {
    // inner box 280 x 80 inside a 300 x 100 box with padding 10
    expect(plotPoints(series, 300, 100, 10).map(p => [p.x, p.y])).toEqual([
      [10, 10],
      [150, 50],
      [290, 90],
    ]);
  });

  it('draws a flat series in the middle', () => {
    const flat = plotPoints(
      [
        { dateKey: '2026-12-01', weightKg: 70 },
        { dateKey: '2026-12-02', weightKg: 70 },
      ],
      300,
      100,
      10,
    );
    expect(flat.map(p => p.y)).toEqual([50, 50]);
  });

  it('centres a single point and returns nothing for no points', () => {
    expect(
      plotPoints([{ dateKey: '2026-12-01', weightKg: 70 }], 300, 100, 10)[0],
    ).toMatchObject({ x: 150, y: 50 });
    expect(plotPoints([], 300, 100, 10)).toEqual([]);
  });
});
