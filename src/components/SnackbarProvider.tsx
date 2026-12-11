import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../theme/theme';
import { AppText } from './AppText';

export type SnackbarOptions = {
  message: string;
  /** Button text such as "Undo"; onAction runs when it is pressed. */
  actionLabel?: string;
  onAction?: () => void;
  durationMs?: number;
};

type SnackbarContextValue = {
  show: (options: SnackbarOptions) => void;
  dismiss: () => void;
};

const DEFAULT_DURATION_MS = 4000;
const ABOVE_TAB_BAR = 72;

const SnackbarContext = createContext<SnackbarContextValue | null>(null);

/** One short message at a time, above the tab bar. A new message replaces the current one. */
export function SnackbarProvider({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const [current, setCurrent] = useState<SnackbarOptions | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  };

  const dismiss = useCallback(() => {
    clearTimer();
    setCurrent(null);
  }, []);

  const show = useCallback((options: SnackbarOptions) => {
    clearTimer();
    setCurrent(options);
    timer.current = setTimeout(
      () => setCurrent(null),
      options.durationMs ?? DEFAULT_DURATION_MS,
    );
  }, []);

  useEffect(() => clearTimer, []);

  const value = useMemo(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <SnackbarContext.Provider value={value}>
      {children}
      {current && (
        <View
          pointerEvents="box-none"
          style={[styles.host, { bottom: insets.bottom + ABOVE_TAB_BAR }]}
        >
          <View accessibilityLiveRegion="polite" style={styles.bar}>
            <AppText color="inverse" style={styles.message}>
              {current.message}
            </AppText>
            {current.actionLabel && (
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={() => {
                  current.onAction?.();
                  dismiss();
                }}
              >
                <AppText variant="label" color="inverse">
                  {current.actionLabel}
                </AppText>
              </Pressable>
            )}
          </View>
        </View>
      )}
    </SnackbarContext.Provider>
  );
}

export function useSnackbar(): SnackbarContextValue {
  const context = useContext(SnackbarContext);
  if (!context) {
    throw new Error('useSnackbar must be used inside <SnackbarProvider>');
  }
  return context;
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: theme.spacing.lg,
    right: theme.spacing.lg,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.brand.charcoal,
    elevation: 6,
  },
  message: {
    flex: 1,
  },
});
