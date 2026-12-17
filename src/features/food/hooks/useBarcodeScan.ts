import { useCallback, useRef, useState } from 'react';
import { Vibration } from 'react-native';
import { describeError } from '../../../api/describeError';
import { cleanBarcode, isValidBarcode } from '../barcode';
import { findFoodByBarcode } from '../foodApi';
import type { FoodDetail } from '../types';

export type ScanPhase =
  | { kind: 'scanning' }
  | { kind: 'looking'; code: string }
  | { kind: 'notFound'; code: string }
  | { kind: 'error'; code: string; message: string };

const HAPTIC_MS = 40;

// A missing vibrator or permission must never block the lookup.
function confirmDetection() {
  try {
    Vibration.vibrate(HAPTIC_MS);
  } catch {
    // ignored on purpose
  }
}

/**
 * Scan state machine: one lookup at a time, repeated camera detections of
 * the same code are ignored until the user resets.
 */
export function useBarcodeScan(onFound: (food: FoodDetail) => void) {
  const [phase, setPhase] = useState<ScanPhase>({ kind: 'scanning' });
  const busy = useRef(false);

  const lookUp = useCallback(
    async (rawCode: string) => {
      const code = cleanBarcode(rawCode);
      if (busy.current || !isValidBarcode(code)) {
        return;
      }
      busy.current = true;
      confirmDetection();
      setPhase({ kind: 'looking', code });
      try {
        const food = await findFoodByBarcode(code);
        if (food) {
          onFound(food);
        } else {
          setPhase({ kind: 'notFound', code });
        }
      } catch (error) {
        setPhase({ kind: 'error', code, message: describeError(error) });
      }
    },
    [onFound],
  );

  const scanAgain = useCallback(() => {
    busy.current = false;
    setPhase({ kind: 'scanning' });
  }, []);

  const retry = useCallback(() => {
    if (phase.kind !== 'error') {
      return;
    }
    busy.current = false;
    lookUp(phase.code);
  }, [phase, lookUp]);

  return { phase, lookUp, scanAgain, retry };
}
