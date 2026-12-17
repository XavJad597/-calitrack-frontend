import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef, useState } from 'react';
import { describeError } from '../api/describeError';
import { useSnackbar } from '../components/SnackbarProvider';

export const UNDO_WINDOW_MS = 5000;

type Options<T extends { id: number }> = {
  /** Deletes on the server and reports a failure through `onError`. */
  deleteOnServer: (
    id: number,
    callbacks: { onError: (error: unknown) => void },
  ) => void;
  messageFor: (item: T) => string;
};

/**
 * Delete with an undo window: the item is hidden at once and only deleted on the server when the
 * window ends (or the screen is left). Undo just brings it back. One pending delete at a time:
 * starting another one commits the previous one.
 */
export function useUndoableRemoval<T extends { id: number }>({
  deleteOnServer,
  messageFor,
}: Options<T>) {
  const snackbar = useSnackbar();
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

  const requestRemoval = useCallback(
    (item: T) => {
      commit();
      setHiddenIds(ids => [...ids, item.id]);
      pending.current = {
        id: item.id,
        timer: setTimeout(commit, UNDO_WINDOW_MS),
      };
      snackbar.show({
        message: messageFor(item),
        actionLabel: 'Undo',
        onAction: undo,
        durationMs: UNDO_WINDOW_MS,
      });
    },
    [commit, messageFor, snackbar, undo],
  );

  // Leaving the screen ends the undo window.
  useFocusEffect(useCallback(() => commit, [commit]));

  return { hiddenIds, requestRemoval };
}
