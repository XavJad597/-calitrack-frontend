import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { toDateKey } from './dates';

/** The user's current day, re-read whenever the screen gets focus (the app may stay open past midnight). */
export function useTodayKey(): string {
  const [todayKey, setTodayKey] = useState(() => toDateKey(new Date()));

  useFocusEffect(
    useCallback(() => {
      setTodayKey(toDateKey(new Date()));
    }, []),
  );

  return todayKey;
}
