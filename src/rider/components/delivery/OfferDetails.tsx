import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { DeliveryRequestOffer } from "@/rider/api/types/delivery.types";
import { RouteLine } from "@/components/delivery/RouteLine";
import { Badge } from "@/components/ui/Badge";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { formatCurrency, formatDistance } from "@/utils/formatters";

function Fact({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.fact}>
      <Ionicons name={icon} size={14} color={colors.primary} />
      <Text style={styles.factText} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

/** What a rider needs to decide on an offer: the money first, then how far. */
export function OfferDetails({ offer }: { offer: DeliveryRequestOffer }) {
  const { pickupDistanceKm } = offer;
  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <View>
          <Text style={styles.label}>You earn</Text>
          <Text style={styles.money}>{formatCurrency(offer.riderEarnings)}</Text>
        </View>
        <View style={styles.right}>
          <Text style={styles.trackingId}>{offer.trackingId}</Text>
          {offer.deliveryType === "EXPRESS" && <Badge label="Express" color={colors.warning} />}
        </View>
      </View>
      <View style={styles.facts}>
        {typeof pickupDistanceKm === "number" && (
          <Fact icon="navigate" text={`${formatDistance(pickupDistanceKm)} to pickup`} />
        )}
        <Fact icon="swap-horizontal" text={`${formatDistance(offer.distanceKm)} trip`} />
        <Fact icon="cube" text={offer.package.description} />
      </View>
      <RouteLine delivery={offer} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 14 },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  label: { fontFamily: fonts.medium, fontSize: fontSize.xs, color: colors.textSecondary },
  money: { fontFamily: fonts.extraBold, fontSize: 30, lineHeight: 36, color: colors.success },
  right: { alignItems: "flex-end", gap: 6 },
  trackingId: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    paddingTop: 2,
  },
  facts: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  fact: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    maxWidth: "100%",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: `${colors.primary}0D`,
  },
  factText: { flexShrink: 1, fontFamily: fonts.semiBold, fontSize: fontSize.xs, color: colors.primary },
});
