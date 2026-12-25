import { StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { RouteLine } from "@/components/delivery/RouteLine";
import { useGlide } from "@/components/motion/motion";
import { PressableScale } from "@/components/motion/PressableScale";
import { Card } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import { colors } from "@/constants/colors";
import { customerStatus } from "@/customer/constants/deliveryStatus";
import { isFinished, stepProgress } from "@/constants/deliveryStatus";
import { fonts, fontSize } from "@/constants/typography";
import type { Delivery } from "@/customer/types/delivery";
import { formatCurrency, formatDate } from "@/utils/formatters";

/** One delivery in a list. Opens it when tapped. */
export function DeliveryCard({ delivery }: { delivery: Delivery }) {
  const { id, trackingId, status, fee, createdAt } = delivery;
  const progress = useGlide(stepProgress(status), 900);

  return (
    <PressableScale
      onPress={() => router.push(`/customer/delivery/${id}`)}
      accessibilityLabel={`Delivery ${trackingId} to ${delivery.dropoff.name}`}
      containerStyle={styles.spaced}
    >
      <Card>
        <View style={styles.row}>
          <Text style={styles.tracking}>{trackingId}</Text>
          <StatusPill status={status} look={customerStatus} />
        </View>
        <RouteLine delivery={delivery} />
        {!isFinished(status) && (
          <View style={styles.track}>
            <View style={[styles.filled, { width: `${Math.max(progress, 0.06) * 100}%` }]} />
          </View>
        )}
        <View style={[styles.row, styles.bottom]}>
          <Text style={styles.date}>{formatDate(createdAt)}</Text>
          <Text style={styles.fee}>{formatCurrency(fee)}</Text>
        </View>
      </Card>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  spaced: { marginBottom: 12 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  tracking: { fontFamily: fonts.bold, fontSize: fontSize.sm, color: colors.textPrimary },
  track: { height: 6, borderRadius: 3, backgroundColor: `${colors.primary}1A`, marginTop: 14 },
  filled: { height: 6, borderRadius: 3, backgroundColor: colors.primary },
  bottom: { marginTop: 14, marginBottom: 0 },
  date: { fontFamily: fonts.regular, fontSize: fontSize.xs, color: colors.textSecondary },
  fee: { fontFamily: fonts.bold, fontSize: fontSize.base, color: colors.textPrimary },
});
