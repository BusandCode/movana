import { useEffect } from "react";
import { Animated, StyleSheet, View, type ViewStyle } from "react-native";
import { useMotionValue, useReducedMotion } from "@/components/motion/motion";
import { Card } from "@/components/ui/Card";
import { colors } from "@/constants/colors";

interface SkeletonProps {
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

/** A grey shape that breathes where something is about to appear. */
export function Skeleton({ width = "100%", height = 16, borderRadius = 8, style }: SkeletonProps) {
  const reduced = useReducedMotion();
  const opacity = useMotionValue(0.45);

  useEffect(() => {
    if (reduced) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 650, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.45, duration: 650, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity, reduced]);

  return <Animated.View style={[styles.base, { width, height, borderRadius, opacity }, style]} />;
}

/** Card-shaped placeholders for a list that is loading. */
export function SkeletonCards({ count = 3 }: { count?: number }) {
  return (
    <View accessibilityLabel="Loading" accessible>
      {Array.from({ length: count }, (_, index) => (
        <Card key={index} style={styles.card}>
          <Skeleton width="45%" height={18} />
          <Skeleton width="85%" />
          <Skeleton width="65%" />
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { backgroundColor: colors.border },
  card: { gap: 12, marginBottom: 12 },
});
