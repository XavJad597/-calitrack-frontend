import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { ApiError } from '../src/api/client';
import {
  UNDO_WINDOW_MS,
  useUndoableRemoval,
} from '../src/hooks/useUndoableRemoval';

const mockShow = jest.fn();

// Focus effects run like normal effects: on mount, cleanup on unmount.
jest.mock('@react-navigation/native', () => ({
  useFocusEffect: (effect: () => void | (() => void)) =>
    require('react').useEffect(effect, [effect]),
}));
// Same object every render, like the real provider's memoized value.
jest.mock('../src/components/SnackbarProvider', () => {
  const snackbar = {
    show: (options: unknown) => mockShow(options),
    dismiss: jest.fn(),
  };
  return { useSnackbar: () => snackbar };
});

type Item = { id: number; label: string };
const FIRST: Item = { id: 1, label: 'first' };
const SECOND: Item = { id: 2, label: 'second' };
const messageFor = (item: Item) => `${item.label} deleted`;

type ServerDelete = (
  id: number,
  callbacks: { onError: (error: unknown) => void },
) => void;

function mountRemoval(deleteOnServer: ServerDelete) {
  const result = {} as ReturnType<typeof useUndoableRemoval<Item>>;
  function Probe() {
    Object.assign(
      result,
      useUndoableRemoval<Item>({ deleteOnServer, messageFor }),
    );
    return null;
  }
  let renderer!: ReactTestRenderer;
  act(() => {
    renderer = create(<Probe />);
  });
  return { result, renderer };
}

describe('useUndoableRemoval', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockShow.mockReset();
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it('hides the item and offers undo, without touching the server yet', () => {
    const deleteOnServer = jest.fn();
    const { result } = mountRemoval(deleteOnServer);

    act(() => result.requestRemoval(FIRST));

    expect(result.hiddenIds).toEqual([1]);
    expect(deleteOnServer).not.toHaveBeenCalled();
    expect(mockShow).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'first deleted',
        actionLabel: 'Undo',
        durationMs: UNDO_WINDOW_MS,
      }),
    );
  });

  it('deletes on the server when the undo window ends', () => {
    const deleteOnServer = jest.fn();
    const { result } = mountRemoval(deleteOnServer);
    act(() => result.requestRemoval(FIRST));

    act(() => {
      jest.advanceTimersByTime(UNDO_WINDOW_MS);
    });

    expect(deleteOnServer).toHaveBeenCalledTimes(1);
    expect(deleteOnServer.mock.calls[0][0]).toBe(1);
  });

  it('brings the item back on undo and never deletes it', () => {
    const deleteOnServer = jest.fn();
    const { result } = mountRemoval(deleteOnServer);
    act(() => result.requestRemoval(FIRST));

    act(() => mockShow.mock.calls[0][0].onAction());
    act(() => {
      jest.advanceTimersByTime(UNDO_WINDOW_MS * 2);
    });

    expect(result.hiddenIds).toEqual([]);
    expect(deleteOnServer).not.toHaveBeenCalled();
  });

  it('commits the previous removal when another one starts', () => {
    const deleteOnServer = jest.fn();
    const { result } = mountRemoval(deleteOnServer);
    act(() => result.requestRemoval(FIRST));

    act(() => result.requestRemoval(SECOND));

    expect(deleteOnServer).toHaveBeenCalledTimes(1);
    expect(deleteOnServer.mock.calls[0][0]).toBe(1);
    expect(result.hiddenIds).toEqual([1, 2]);
  });

  it('shows the item again and says why when the server refuses', () => {
    const deleteOnServer = jest.fn<void, Parameters<ServerDelete>>(
      (_id, callbacks) =>
        callbacks.onError(new ApiError(404, 'Weigh-in not found')),
    );
    const { result } = mountRemoval(deleteOnServer);
    act(() => result.requestRemoval(FIRST));

    act(() => {
      jest.advanceTimersByTime(UNDO_WINDOW_MS);
    });

    expect(result.hiddenIds).toEqual([]);
    expect(mockShow).toHaveBeenLastCalledWith({
      message: 'Weigh-in not found',
    });
  });

  it('deletes at once when the screen is left', () => {
    const deleteOnServer = jest.fn();
    const { result, renderer } = mountRemoval(deleteOnServer);
    act(() => result.requestRemoval(FIRST));

    act(() => renderer.unmount());

    expect(deleteOnServer).toHaveBeenCalledTimes(1);
  });
});
