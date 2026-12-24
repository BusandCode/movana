import type { ReactNode } from "react";
import { Animated, Pressable, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import { useMotionValue, useReducedMotion } from "@/components/motion/motion";

interface PressableScaleProps extends Omit<PressableProps, "style" | "children"> {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Layout for the outer box, such as `flex: 1`. */
  containerStyle?: StyleProp<ViewStyle>;
}

/** Dips slightly under the finger and springs back. */
export function PressableScale({ children, style, containerStyle, ...rest }: PressableScaleProps) {
  const reduced = useReducedMotion();
  const scale = useMotionValue(1);
  const springTo = (toValue: number) => {
    if (reduced) return;
    Animated.spring(scale, { toValue, speed: 40, bounciness: 6, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={[containerStyle, { transform: [{ scale }] }]}>
      <Pressable
        accessibilityRole="button"
        {...rest}
        onPressIn={() => springTo(0.97)}
        onPressOut={() => springTo(1)}
        style={({ pressed }) => [style, pressed && { opacity: 0.88 }]}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}
