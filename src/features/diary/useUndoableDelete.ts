import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef, useState } from 'react';
import { describeError } from '../../api/describeError';
import { useSnackbar } from '../../components/SnackbarProvider';
import { useDeleteEntry } from './queries';
import type { DiaryEntry } from './types';

export const UNDO_WINDOW_MS = 5000;

/**
 * Delete with an undo window: the entry is hidden at once and only deleted on the server when the
 * window ends (or the screen is left). Undo just brings it back. One pending delete at a time:
 * starting another one commits the previous one.
 */
export function useUndoableDelete() {
  const snackbar = useSnackbar();
  const { mutate: deleteOnServer } = useDeleteEntry();
  const [hiddenIds, setHiddenIds] = useState<number[]>([]);
  const pending = useRef<{
    id: number;
    timer: ReturnType<typeof setTimeout>;
  } | null>(null);

  const commit = useCallback(() => {
    const current = pending.current;
    if (!current) {
      return;
    }
    clearTimeout(current.timer);
    pending.current = null;
    deleteOnServer(current.id, {
      onError: error => {
        setHiddenIds(ids => ids.filter(id => id !== current.id));
        snackbar.show({ message: describeError(error) });
      },
    });
  }, [deleteOnServer, snackbar]);

  const undo = useCallback(() => {
    const current = pending.current;
    if (!current) {
      return;
    }
    clearTimeout(current.timer);
    pending.current = null;
    setHiddenIds(ids => ids.filter(id => id !== current.id));
  }, []);

  const requestDelete = useCallback(
    (entry: DiaryEntry) => {
      commit();
      setHiddenIds(ids => [...ids, entry.id]);
      pending.current = {
        id: entry.id,
        timer: setTimeout(commit, UNDO_WINDOW_MS),
      };
      snackbar.show({
        message: `${entry.foodName} deleted`,
        actionLabel: 'Undo',
        onAction: undo,
        durationMs: UNDO_WINDOW_MS,
      });
    },
    [commit, snackbar, undo],
  );

  // Leaving the screen ends the undo window.
  useFocusEffect(useCallback(() => commit, [commit]));

  return { hiddenIds, requestDelete };
}
