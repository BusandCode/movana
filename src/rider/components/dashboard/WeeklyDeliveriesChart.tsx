import { StyleSheet, Text, View } from "react-native";
import { useGlide } from "@/components/motion/motion";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import type { WeeklyDelivery } from "@/rider/types/rider";

const HEIGHT = 110;
const EMPTY_BAR = 6;

/** Deliveries per day. The bars grow into place. */
export function WeeklyDeliveriesChart({ data }: { data: WeeklyDelivery[] }) {
  const growth = useGlide(1, 900);
  const most = Math.max(...data.map(({ count }) => count), 1);
  const total = data.reduce((sum, { count }) => sum + count, 0);
  const today = new Date().toLocaleDateString("en-US", { weekday: "short" });

  return (
    <View>
      <View style={styles.header}>
        <Text style={styles.title}>This week</Text>
        <Text style={styles.total}>
          {total} {total === 1 ? "delivery" : "deliveries"}
        </Text>
      </View>
      <View style={styles.chart}>
        {data.map(({ day, count }) => {
          const isToday = day === today;
          const height = EMPTY_BAR + (count / most) * (HEIGHT - EMPTY_BAR) * growth;
          return (
            <View
              key={day}
              style={styles.column}
              accessible
              accessibilityLabel={`${day}, ${count} ${count === 1 ? "delivery" : "deliveries"}`}
            >
              <Text style={[styles.count, isToday && styles.active]}>{count > 0 ? count : ""}</Text>
              <View
                style={[
                  styles.bar,
                  { height },
                  count > 0 && { backgroundColor: isToday ? colors.primary : `${colors.primary}55` },
                ]}
              />
              <Text style={[styles.day, isToday && styles.active]}>{day}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 12,
  },
  title: { fontFamily: fonts.bold, fontSize: fontSize.lg, color: colors.textPrimary },
  total: { fontFamily: fonts.semiBold, fontSize: fontSize.sm, color: colors.textSecondary },
  chart: { flexDirection: "row", alignItems: "flex-end", height: HEIGHT + 44 },
  column: { flex: 1, alignItems: "center" },
  bar: { width: 24, borderRadius: 8, backgroundColor: colors.border },
  count: { fontFamily: fonts.bold, fontSize: fontSize.xs, color: colors.textSecondary, marginBottom: 4 },
  day: { fontFamily: fonts.medium, fontSize: fontSize.xs, color: colors.textSecondary, marginTop: 6 },
  active: { fontFamily: fonts.bold, color: colors.primary },
});
