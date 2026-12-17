import { addDays, formatShortDate, parseDateKey } from '../diary/dates';
import type { WeightEntry } from './weightApi';

export type WeightSummary = {
  currentKg: number;
  startKg: number;
  /** Current minus start, one decimal. */
  changeKg: number;
  weighInCount: number;
};

export type ChartRange = '30d' | 'all';

export type ChartPoint = { dateKey: string; weightKg: number };
export type PlottedPoint = ChartPoint & { x: number; y: number };

const DAY_MS = 86_400_000;
const MINUS = '−';
const roundOneDecimal = (value: number) => Math.round(value * 10) / 10;

/** Entries come newest first: the first is the current weight, the last is where the user started. */
export function summarizeWeights(
  newestFirst: WeightEntry[],
): WeightSummary | null {
  const current = newestFirst[0];
  const start = newestFirst[newestFirst.length - 1];
  if (!current || !start) {
    return null;
  }
  return {
    currentKg: current.weightKg,
    startKg: start.weightKg,
    changeKg: roundOneDecimal(current.weightKg - start.weightKg),
    weighInCount: newestFirst.length,
  };
}

export const formatKg = (kg: number) => kg.toFixed(1);

/** Neutral wording only: no "lost" / "gained", no colour (spec S10). */
export function describeChange(summary: WeightSummary): string {
  if (summary.weighInCount === 1) {
    return 'Your first weigh-in';
  }
  if (summary.changeKg === 0) {
    return 'No change since you started';
  }
  const sign = summary.changeKg > 0 ? '+' : MINUS;
  return `${sign}${formatKg(Math.abs(summary.changeKg))} kg since you started`;
}

export function daysBetween(fromKey: string, toKey: string): number {
  return Math.round(
    (parseDateKey(toKey).getTime() - parseDateKey(fromKey).getTime()) / DAY_MS,
  );
}

/** "Tue 17 Nov", with the year once it is not the current year. */
export function formatWeighInDate(dateKey: string, todayKey: string): string {
  const sameYear = dateKey.slice(0, 4) === todayKey.slice(0, 4);
  return sameYear
    ? formatShortDate(dateKey)
    : `${formatShortDate(dateKey)} ${dateKey.slice(0, 4)}`;
}

/**
 * Chart data, oldest first: the last 30 days (today and the 29 before it) or everything,
 * with one point per day (the newest weigh-in of that day).
 */
export function chartSeries(
  newestFirst: WeightEntry[],
  range: ChartRange,
  todayKey: string,
): ChartPoint[] {
  const firstDay = addDays(todayKey, -29);
  const seen = new Set<string>();
  const points: ChartPoint[] = [];
  for (const entry of newestFirst) {
    const inRange = range === 'all' || entry.measuredOn >= firstDay;
    if (inRange && !seen.has(entry.measuredOn)) {
      seen.add(entry.measuredOn);
      points.push({ dateKey: entry.measuredOn, weightKg: entry.weightKg });
    }
  }
  return points.reverse();
}

/**
 * Pixel positions inside a width x height box with `padding` on every side. X follows the real
 * dates; Y puts the lightest weight at the bottom. A flat series is drawn in the middle.
 */
export function plotPoints(
  points: ChartPoint[],
  width: number,
  height: number,
  padding: number,
): PlottedPoint[] {
  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last) {
    return [];
  }
  const innerWidth = width - padding * 2;
  const innerHeight = height - padding * 2;
  const firstKey = first.dateKey;
  const spanDays = daysBetween(firstKey, last.dateKey);
  const weights = points.map(point => point.weightKg);
  const min = Math.min(...weights);
  const max = Math.max(...weights);

  return points.map(point => {
    const x =
      spanDays === 0
        ? width / 2
        : padding +
          (daysBetween(firstKey, point.dateKey) / spanDays) * innerWidth;
    const y =
      max === min
        ? height / 2
        : padding + ((max - point.weightKg) / (max - min)) * innerHeight;
    return { ...point, x, y };
  });
}
