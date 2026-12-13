import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

/**
 * Microinteractions (owner direction 2026-12-13, after shiv.remastered reel):
 * button press spring-back, cards growing from where they are, interruptible
 * animations. Built only on React Native Animated (native driver, cheap on
 * weak phones). Every animation checks the system reduce-motion setting and
 * becomes instant when it is on. Animations never block input: a new press
 * stops the running spring and takes over immediately.
 */

/** True when the phone's reduce-motion accessibility setting is on. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let cancelled = false;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (!cancelled) setReduced(enabled);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      cancelled = true;
      sub.remove();
    };
  }, []);
  return reduced;
}

interface PressableScaleProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/**
 * Button press microinteraction: shrinks a little under the finger, then
 * springs back on release. Interruptible — pressing again mid-spring stops
 * the old animation and responds at once.
 */
export function PressableScale({ style, children, disabled, ...rest }: PressableScaleProps) {
  const reduced = useReducedMotion();
  const [scale] = useState(() => new Animated.Value(1));
  const running = useRef<Animated.CompositeAnimation | null>(null);

  const springTo = (toValue: number) => {
    running.current?.stop();
    if (reduced) {
      scale.setValue(1);
      return;
    }
    running.current = Animated.spring(scale, {
      toValue,
      useNativeDriver: true,
      speed: 40,
      bounciness: toValue === 1 ? 8 : 0,
    });
    running.current.start();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        {...rest}
        disabled={disabled}
        onPressIn={(event) => {
          if (!disabled) springTo(0.97);
          rest.onPressIn?.(event);
        }}
        onPressOut={(event) => {
          springTo(1);
          rest.onPressOut?.(event);
        }}
        style={style}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

/**
 * Card entrance: grows from where it already is (scale 0.96 → 1 + fade),
 * staggered by index so a results list settles in order. Reduced motion
 * shows the card immediately.
 */
export function GrowIn({
  index = 0,
  children,
}: {
  index?: number;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduced) {
      progress.setValue(1);
      return undefined;
    }
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 260,
      delay: Math.min(index, 6) * 50,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [index, progress, reduced]);

  return (
    <Animated.View
      style={{
        opacity: progress,
        transform: [
          {
            scale: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [0.96, 1],
            }),
          },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}
