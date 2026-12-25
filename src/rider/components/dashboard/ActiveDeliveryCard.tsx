import { StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { RouteLine } from "@/components/delivery/RouteLine";
import { useGlide } from "@/components/motion/motion";
import { PressableScale } from "@/components/motion/PressableScale";
import { PulseDot } from "@/components/motion/PulseDot";
import { colors } from "@/constants/colors";
import { stepProgress } from "@/constants/deliveryStatus";
import { riderStatus, NEXT_STEP } from "@/rider/constants/deliveryStatus";
import { fonts, fontSize } from "@/constants/typography";
import type { Delivery } from "@/rider/types/delivery";
import { formatCurrency } from "@/utils/formatters";

/** A delivery the rider is doing now, with what to do next. Opens it when tapped. */
export function ActiveDeliveryCard({ delivery }: { delivery: Delivery }) {
  const progress = useGlide(stepProgress(delivery.status));

  return (
    <PressableScale
      onPress={() => router.push(`/rider/delivery/${delivery.id}`)}
      accessibilityLabel={`Continue delivery ${delivery.trackingId}`}
    >
      <LinearGradient
        colors={[colors.primary, colors.primaryDark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1.2, y: 1.4 }}
        style={styles.card}
      >
        <View style={styles.row}>
          <PulseDot color={colors.surface} size={8} />
          <Text style={styles.status}>{riderStatus[delivery.status].label}</Text>
          <Text style={styles.earnings}>{formatCurrency(delivery.riderEarnings)}</Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${progress * 100}%` }]} />
        </View>
        <RouteLine delivery={delivery} isLight />
        <View style={styles.next}>
          <Text style={styles.nextText} numberOfLines={1}>
            Next: {NEXT_STEP[delivery.status]?.label ?? "See details"}
          </Text>
          <Ionicons name="arrow-forward" size={18} color={colors.primary} />
        </View>
      </LinearGradient>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 24, padding: 18, gap: 16 },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  status: { flex: 1, fontFamily: fonts.bold, fontSize: fontSize.base, color: colors.surface },
  earnings: { fontFamily: fonts.extraBold, fontSize: fontSize.lg, color: colors.surface },
  track: { height: 5, borderRadius: 3, backgroundColor: `${colors.surface}33`, overflow: "hidden" },
  fill: { height: 5, borderRadius: 3, backgroundColor: colors.surface },
  next: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 46,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: colors.surface,
  },
  nextText: { flex: 1, fontFamily: fonts.bold, fontSize: fontSize.sm, color: colors.primary },
});
