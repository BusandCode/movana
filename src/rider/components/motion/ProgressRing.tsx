import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useGlide } from "@/components/motion/motion";

interface ProgressRingProps {
  /** 0 to 1. */
  progress: number;
  size: number;
  strokeWidth: number;
  color: string;
  trackColor: string;
  children?: ReactNode;
}

export function ProgressRing({
  progress,
  size,
  strokeWidth,
  color,
  trackColor,
  children,
}: ProgressRingProps) {
  const shown = useGlide(Math.min(Math.max(progress, 0), 1), 900);
  const radius = (size - strokeWidth) / 2;
  const length = 2 * Math.PI * radius;
  const circle = { cx: size / 2, cy: size / 2, r: radius, strokeWidth, fill: "none" };

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle {...circle} stroke={trackColor} />
        {shown > 0 && (
          <Circle
            {...circle}
            stroke={color}
            strokeLinecap="round"
            strokeDasharray={`${shown * length} ${length}`}
            rotation={-90}
            origin={`${size / 2}, ${size / 2}`}
          />
        )}
      </Svg>
      <View style={styles.middle}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  middle: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
});
