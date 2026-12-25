import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useGlide } from "@/components/motion/motion";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";

interface DonutSegment {
  label: string;
  /** Out of 100. */
  value: number;
  color: string;
}

const SIZE = 128;
const STROKE = 18;
const RADIUS = (SIZE - STROKE) / 2;
const LENGTH = 2 * Math.PI * RADIUS;

/** Shares of a whole. The ring sweeps round to its full length. */
export function DonutChart({ segments }: { segments: DonutSegment[] }) {
  const sweep = useGlide(1, 1000);
  const total = segments.reduce((sum, { value }) => sum + value, 0) || 1;
  const startOf = (index: number) =>
    segments.slice(0, index).reduce((sum, { value }) => sum + value, 0) / total;

  return (
    <View style={styles.container}>
      <Svg width={SIZE} height={SIZE}>
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          stroke={`${colors.border}80`}
          strokeWidth={STROKE}
          fill="none"
        />
        {segments.map(
          ({ label, value, color }, index) =>
            value > 0 && (
              <Circle
                key={label}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                stroke={color}
                strokeWidth={STROKE}
                strokeDasharray={`${(value / total) * LENGTH * sweep} ${LENGTH}`}
                fill="none"
                rotation={startOf(index) * 360 * sweep - 90}
                origin={`${SIZE / 2}, ${SIZE / 2}`}
              />
            ),
        )}
      </Svg>
      <View style={styles.legend}>
        {segments.map(({ label, value, color }) => (
          <View key={label} style={styles.row}>
            <View style={[styles.swatch, { backgroundColor: color }]} />
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{value}%</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: "row", alignItems: "center", gap: 22 },
  legend: { flex: 1, gap: 10 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  swatch: { width: 10, height: 10, borderRadius: 3 },
  label: { flex: 1, fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textPrimary },
  value: { fontFamily: fonts.bold, fontSize: fontSize.sm, color: colors.textPrimary },
});
