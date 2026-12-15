import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, Platform, type StyleProp, type ViewStyle } from 'react-native';

type ScreenTransitionProps = {
  transitionKey: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  fromScale?: number;
};

/**
 * Screen entrance: starts slightly scaled down + transparent, springs to 1
 * with a subtle overshoot bounce (light dezoom effect).
 */
export function ScreenTransition({ transitionKey, children, style, fromScale = 0.96 }: ScreenTransitionProps) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    anim.setValue(0);
    const spring = Animated.spring(anim, {
      toValue: 1,
      damping: 15,
      stiffness: 170,
      mass: 0.9,
      useNativeDriver: Platform.OS !== 'web',
    });
    spring.start();
    return () => spring.stop();
  }, [transitionKey, anim]);

  const scale = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [fromScale, 1],
  });

  return (
    <Animated.View style={[{ flex: 1 }, style, { opacity: anim, transform: [{ scale }] }]}>
      {children}
    </Animated.View>
  );
}

type AnimatedMountProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  pointerEvents?: 'none' | 'box-none' | 'auto';
  translateFrom?: number;
};

/** Mount animation for sheets/modals: fade + gentle slide-up. */
export function AnimatedMount({ children, style, pointerEvents, translateFrom = 10 }: AnimatedMountProps) {  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(anim, {
      toValue: 1,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [anim]);

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [translateFrom, 0],
  });

  return (
    <Animated.View style={[style, { opacity: anim, transform: [{ translateY }] }]} pointerEvents={pointerEvents}>
      {children}
    </Animated.View>
  );
}

/**
 * Bottom-sheet open/close animation: fades + slides up on mount,
 * fades + slides down on close(cb) before unmounting.
 */
export function useSheetAnimation() {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(anim, {
      toValue: 1,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [anim]);

  const close = (callback: () => void) => {
    Animated.timing(anim, {
      toValue: 0,
      duration: 210,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start(() => callback());
  };

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [22, 0],
  });

  return { opacity: anim, translateY, close };
}
