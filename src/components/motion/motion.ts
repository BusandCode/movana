import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AccessibilityInfo, Animated, Easing } from "react-native";

// The phone's Reduce Motion setting, shared by every animation in the app.
let isReduced = false;
const listeners = new Set<() => void>();
const setReduced = (value: boolean) => {
  isReduced = value;
  listeners.forEach((notify) => notify());
};
AccessibilityInfo.isReduceMotionEnabled().then(setReduced, () => setReduced(false));
AccessibilityInfo.addEventListener("reduceMotionChanged", setReduced);

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    () => isReduced,
  );
}

/** An animated value that lasts as long as its component. */
export function useMotionValue(initial: number): Animated.Value {
  const [value] = useState(() => new Animated.Value(initial));
  return value;
}

/** A number that glides to its target. Starts from 0, or at the target when `from` says so. */
export function useGlide(target: number, duration = 700, from = 0): number {
  const reduced = useReducedMotion();
  const value = useMotionValue(from);
  const [shown, setShown] = useState(from);
  const current = useRef(from);

  useEffect(() => {
    const listener = value.addListener(({ value: next }) => {
      current.current = next;
      setShown(next);
    });
    return () => value.removeListener(listener);
  }, [value]);

  useEffect(() => {
    if (current.current === target) return;
    const glide = Animated.timing(value, {
      toValue: target,
      duration: reduced ? 0 : duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    glide.start();
    return () => glide.stop();
  }, [value, target, duration, reduced]);

  return shown;
}
