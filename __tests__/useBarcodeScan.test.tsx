import React from 'react';
import { Vibration } from 'react-native';
import { act, create } from 'react-test-renderer';
import { ApiError } from '../src/api/client';
import { findFoodByBarcode } from '../src/features/food/foodApi';
import {
  useBarcodeScan,
  type ScanPhase,
} from '../src/features/food/hooks/useBarcodeScan';
import type { FoodDetail } from '../src/features/food/types';

jest.mock('../src/features/food/foodApi');

const lookup = findFoodByBarcode as jest.MockedFunction<
  typeof findFoodByBarcode
>;
const FOOD = { id: 7, name: 'Pindakaas' } as FoodDetail;

function mountScan() {
  const onFound = jest.fn();
  const result = {} as ReturnType<typeof useBarcodeScan>;
  function Probe() {
    Object.assign(result, useBarcodeScan(onFound));
    return null;
  }
  act(() => {
    create(<Probe />);
  });
  return { result, onFound };
}

const phaseOf = (result: { phase: ScanPhase }) => result.phase.kind;

describe('useBarcodeScan', () => {
  beforeEach(() => {
    lookup.mockReset();
    jest.spyOn(Vibration, 'vibrate').mockImplementation(() => undefined);
  });

  it('hands a known product to onFound', async () => {
    lookup.mockResolvedValue(FOOD);
    const { result, onFound } = mountScan();

    await act(async () => {
      await result.lookUp('8710398000000');
    });

    expect(lookup).toHaveBeenCalledWith('8710398000000');
    expect(onFound).toHaveBeenCalledWith(FOOD);
    expect(Vibration.vibrate).toHaveBeenCalled();
  });

  it('still looks the product up when vibration fails', async () => {
    jest.spyOn(Vibration, 'vibrate').mockImplementation(() => {
      throw new Error('vibrate: missing android.permission.VIBRATE');
    });
    lookup.mockResolvedValue(FOOD);
    const { result, onFound } = mountScan();

    await act(async () => {
      await result.lookUp('8710398000000');
    });

    expect(onFound).toHaveBeenCalledWith(FOOD);
  });

  it('reports an unknown product', async () => {
    lookup.mockResolvedValue(null);
    const { result, onFound } = mountScan();

    await act(async () => {
      await result.lookUp('8710398000000');
    });

    expect(phaseOf(result)).toBe('notFound');
    expect(onFound).not.toHaveBeenCalled();
  });

  it('ignores repeated detections while a lookup is running', async () => {
    lookup.mockResolvedValue(null);
    const { result } = mountScan();

    await act(async () => {
      await Promise.all([
        result.lookUp('8710398000000'),
        result.lookUp('8710398000000'),
      ]);
    });

    expect(lookup).toHaveBeenCalledTimes(1);
  });

  it('ignores codes that are not valid barcodes', async () => {
    const { result } = mountScan();

    await act(async () => {
      await result.lookUp('123');
    });

    expect(lookup).not.toHaveBeenCalled();
    expect(phaseOf(result)).toBe('scanning');
  });

  it('shows an error and retries the same code', async () => {
    lookup.mockRejectedValueOnce(new ApiError(0, 'No connection'));
    lookup.mockResolvedValueOnce(FOOD);
    const { result, onFound } = mountScan();

    await act(async () => {
      await result.lookUp('8710398000000');
    });
    expect(phaseOf(result)).toBe('error');

    await act(async () => {
      result.retry();
    });
    expect(lookup).toHaveBeenLastCalledWith('8710398000000');
    expect(onFound).toHaveBeenCalledWith(FOOD);
  });

  it('scans again after an unknown product', async () => {
    lookup.mockResolvedValue(null);
    const { result } = mountScan();
    await act(async () => {
      await result.lookUp('8710398000000');
    });

    act(() => result.scanAgain());

    expect(phaseOf(result)).toBe('scanning');
  });
});
