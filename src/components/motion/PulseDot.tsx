import { useEffect } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import { useMotionValue, useReducedMotion } from "@/components/motion/motion";

interface PulseDotProps {
  color: string;
  size?: number;
  /** Off shows a plain dot. */
  isActive?: boolean;
}

/** A dot with a soft ring spreading from it, for things happening right now. */
export function PulseDot({ color, size = 10, isActive = true }: PulseDotProps) {
  const reduced = useReducedMotion();
  const progress = useMotionValue(0);
  const isMoving = isActive && !reduced;

  useEffect(() => {
    if (!isMoving) return;
    progress.setValue(0);
    const pulse = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: 1800,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    );
    pulse.start();
    return () => pulse.stop();
  }, [progress, isMoving]);

  const circle = { width: size, height: size, borderRadius: size / 2, backgroundColor: color };
  return (
    <View style={{ width: size, height: size }}>
      {isMoving && (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            circle,
            {
              opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }),
              transform: [{ scale: progress.interpolate({ inputRange: [0, 1], outputRange: [1, 3] }) }],
            },
          ]}
        />
      )}
      <View style={circle} />
    </View>
  );
}
