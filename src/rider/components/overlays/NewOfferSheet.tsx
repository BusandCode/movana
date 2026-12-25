import { useCallback, useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import type { DeliveryRequestOffer } from "@/rider/api/types/delivery.types";
import { OfferDetails } from "@/rider/components/delivery/OfferDetails";
import { BottomSheet } from "@/rider/components/motion/BottomSheet";
import { PulseDot } from "@/components/motion/PulseDot";
import { Button } from "@/components/ui/Button";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { useOfferAnswer } from "@/rider/features/deliveries/useOfferAnswer";
import { useDeliveryStore } from "@/rider/store/deliveryStore";

/** Slides up when a delivery comes in. Closing it leaves the offer on the home screen. */
export function NewOfferSheet({ offer }: { offer: DeliveryRequestOffer }) {
  const setAside = useDeliveryStore((s) => s.setAside);
  const { answer, accept, reject } = useOfferAnswer(offer.id);
  const close = useCallback(() => setAside(offer.id), [setAside, offer.id]);

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }, []);

  return (
    <BottomSheet onClose={close}>
      <View style={styles.header}>
        <PulseDot color={colors.success} />
        <Text style={styles.title}>New delivery</Text>
        <Text style={styles.later} accessibilityRole="button" onPress={close}>
          Later
        </Text>
      </View>
      <OfferDetails offer={offer} />
      <View style={styles.actions}>
        <Button
          label="Reject"
          variant="outline"
          onPress={reject}
          isLoading={answer === "reject"}
          disabled={answer !== null}
          style={styles.reject}
        />
        <Button
          label="Accept"
          onPress={accept}
          isLoading={answer === "accept"}
          disabled={answer !== null}
          style={styles.accept}
        />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14, paddingLeft: 6 },
  title: { flex: 1, fontFamily: fonts.extraBold, fontSize: fontSize.xl, color: colors.textPrimary },
  later: { fontFamily: fonts.semiBold, fontSize: fontSize.sm, color: colors.textSecondary, padding: 8 },
  actions: { flexDirection: "row", gap: 10, marginTop: 20 },
  reject: { flex: 1 },
  accept: { flex: 2 },
});
