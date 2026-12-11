import React, { useMemo, useRef } from 'react';
import { Animated, PanResponder, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { theme } from '../../../theme/theme';

type SwipeToDeleteRowProps = {
  children: React.ReactNode;
  onDelete: () => void;
  /** Spoken name of the row, used for the screen reader "delete" action. */
  label: string;
};

const SWIPE_START_PX = 12;
const DELETE_AT_FRACTION = 0.4;
const FLING_VELOCITY = 0.8;

/** Swipe a row to the left to delete it; screen readers get a "delete" action instead. */
export function SwipeToDeleteRow({
  children,
  onDelete,
  label,
}: SwipeToDeleteRowProps) {
  const translateX = useRef(new Animated.Value(0)).current;
  const width = useRef(0);
  const onDeleteRef = useRef(onDelete);
  onDeleteRef.current = onDelete;

  // Only visible while swiping, so it never shows through the row's edges.
  const backgroundOpacity = translateX.interpolate({
    inputRange: [-24, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const panResponder = useMemo(() => {
    const snapBack = () =>
      Animated.spring(translateX, {
        toValue: 0,
        useNativeDriver: true,
      }).start();

    return PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dx) > SWIPE_START_PX &&
        Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.5,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, gesture) =>
        translateX.setValue(Math.min(0, gesture.dx)),
      onPanResponderRelease: (_, gesture) => {
        const farEnough = gesture.dx < -width.current * DELETE_AT_FRACTION;
        const flung =
          gesture.vx < -FLING_VELOCITY && gesture.dx < -SWIPE_START_PX;
        if (farEnough || flung) {
          Animated.timing(translateX, {
            toValue: -width.current,
            duration: 160,
            useNativeDriver: true,
          }).start(() => onDeleteRef.current());
        } else {
          snapBack();
        }
      },
      onPanResponderTerminate: snapBack,
    });
  }, [translateX]);

  return (
    <View
      style={styles.container}
      onLayout={event => {
        width.current = event.nativeEvent.layout.width;
      }}
      accessibilityActions={[{ name: 'delete', label: `Delete ${label}` }]}
      onAccessibilityAction={event => {
        if (event.nativeEvent.actionName === 'delete') {
          onDelete();
        }
      }}
    >
      <Animated.View
        style={[styles.background, { opacity: backgroundOpacity }]}
      >
        <AppText variant="label" color="inverse">
          Delete
        </AppText>
      </Animated.View>
      <Animated.View
        style={[styles.foreground, { transform: [{ translateX }] }]}
        {...panResponder.panHandlers}
      >
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  background: {
    ...StyleSheet.absoluteFill,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingRight: theme.spacing.lg,
    backgroundColor: theme.colors.status.error,
  },
  foreground: {
    backgroundColor: theme.colors.background.surface,
  },
});
