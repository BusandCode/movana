import type { ReactNode } from "react";
import { useEffect } from "react";
import { Animated, Easing, type StyleProp, type ViewStyle } from "react-native";
import { useMotionValue, useReducedMotion } from "@/components/motion/motion";

interface RevealProps {
  children: ReactNode;
  /** Position in a list, so items arrive one after another. */
  index?: number;
  style?: StyleProp<ViewStyle>;
}

const STEP_MS = 60;
const LAST_STEP = 6;

/** Fades and rises into place the first time it is shown. */
export function Reveal({ children, index = 0, style }: RevealProps) {
  const reduced = useReducedMotion();
  const progress = useMotionValue(0);

  useEffect(() => {
    const arrive = Animated.timing(progress, {
      toValue: 1,
      duration: reduced ? 0 : 380,
      delay: reduced ? 0 : Math.min(index, LAST_STEP) * STEP_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    arrive.start();
    return () => arrive.stop();
  }, [progress, index, reduced]);

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [18, 0] });
  return (
    <Animated.View style={[style, { opacity: progress, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}
