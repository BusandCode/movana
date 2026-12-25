import { Animated, StyleSheet, View } from "react-native";
import type { DeliveryRequestOffer } from "@/rider/api/types/delivery.types";
import { OfferDetails } from "@/rider/components/delivery/OfferDetails";
import { useMotionValue, useReducedMotion } from "@/components/motion/motion";
import { PressableScale } from "@/components/motion/PressableScale";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useOfferAnswer } from "@/rider/features/deliveries/useOfferAnswer";

interface OfferCardProps {
  offer: DeliveryRequestOffer;
  onOpen: () => void;
}

export function OfferCard({ offer, onOpen }: OfferCardProps) {
  const reduced = useReducedMotion();
  const leaving = useMotionValue(0);
  const { answer, accept, reject } = useOfferAnswer(offer.id);

  const slide = (toValue: number) =>
    Animated.timing(leaving, { toValue, duration: reduced ? 0 : 220, useNativeDriver: true }).start();

  // Slides away at once, and comes back if the server says no.
  const handleReject = async () => {
    slide(1);
    if (!(await reject())) slide(0);
  };

  return (
    <Animated.View
      style={{
        opacity: leaving.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
        transform: [{ translateX: leaving.interpolate({ inputRange: [0, 1], outputRange: [0, -320] }) }],
      }}
    >
      <Card style={styles.card}>
        <PressableScale
          onPress={onOpen}
          accessibilityLabel={`Delivery ${offer.trackingId}, see details`}
        >
          <OfferDetails offer={offer} />
        </PressableScale>
        <View style={styles.actions}>
          <Button
            label="Reject"
            variant="outline"
            size="small"
            onPress={handleReject}
            disabled={answer !== null}
            style={styles.reject}
          />
          <Button
            label="Accept"
            size="small"
            onPress={accept}
            isLoading={answer === "accept"}
            disabled={answer !== null}
            style={styles.accept}
          />
        </View>
      </Card>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 12, gap: 16 },
  actions: { flexDirection: "row", gap: 10 },
  reject: { flex: 1 },
  accept: { flex: 2 },
});
