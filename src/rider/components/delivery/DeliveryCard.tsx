import { StyleSheet, Text, View } from "react-native";
import { RouteLine } from "@/components/delivery/RouteLine";
import { PressableScale } from "@/components/motion/PressableScale";
import { Card } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import { colors } from "@/constants/colors";
import { riderStatus } from "@/rider/constants/deliveryStatus";
import { fonts, fontSize } from "@/constants/typography";
import type { Delivery } from "@/rider/types/delivery";
import { formatCurrency, formatDate, formatDistance } from "@/utils/formatters";

interface DeliveryCardProps {
  delivery: Delivery;
  onPress: () => void;
}

/** A past delivery. */
export function DeliveryCard({ delivery, onPress }: DeliveryCardProps) {
  // Only a completed delivery was paid.
  const wasPaid = delivery.status === "DELIVERED";
  return (
    <PressableScale onPress={onPress} accessibilityLabel={`Delivery ${delivery.trackingId}`}>
      <Card style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.trackingId}>{delivery.trackingId}</Text>
          <StatusPill status={delivery.status} look={riderStatus} />
        </View>
        <RouteLine delivery={delivery} />
        <View style={[styles.row, styles.footer]}>
          <Text style={styles.meta}>
            {formatDate(delivery.updatedAt)} · {formatDistance(delivery.distanceKm)}
          </Text>
          <Text style={[styles.earnings, !wasPaid && styles.unpaid]}>
            {wasPaid ? `+${formatCurrency(delivery.riderEarnings)}` : "Not paid"}
          </Text>
        </View>
      </Card>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { gap: 14, marginBottom: 12 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  footer: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 },
  trackingId: { fontFamily: fonts.bold, fontSize: fontSize.base, color: colors.textPrimary },
  meta: { fontFamily: fonts.regular, fontSize: fontSize.xs, color: colors.textSecondary },
  earnings: { fontFamily: fonts.extraBold, fontSize: fontSize.base, color: colors.success },
  unpaid: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textSecondary },
});
