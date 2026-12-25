import { useEffect, useRef, useState } from "react";
import { Alert, Image, RefreshControl, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { deliveriesApi } from "@/customer/api/endpoints/deliveries.api";
import { errorMessage } from "@/api/errors";
import { CodeCard } from "@/customer/components/delivery/CodeCard";
import { DeliveryTimeline } from "@/components/delivery/DeliveryTimeline";
import { PaymentCard } from "@/customer/components/delivery/PaymentCard";
import { RiderCard } from "@/customer/components/delivery/RiderCard";
import { RouteLine } from "@/components/delivery/RouteLine";
import { RouteMap } from "@/components/map/RouteMap";
import { PulseDot } from "@/components/motion/PulseDot";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorBanner, LoadProblem } from "@/components/ui/Notice";
import { Screen } from "@/components/ui/Screen";
import { SkeletonCards } from "@/components/ui/Skeleton";
import { colors } from "@/constants/colors";
import { customerStatus, canCancel } from "@/customer/constants/deliveryStatus";
import { isFinished } from "@/constants/deliveryStatus";
import { fonts, fontSize } from "@/constants/typography";
import { describeProgress } from "@/customer/features/deliveries/describeProgress";
import { useDelivery } from "@/customer/features/deliveries/useDelivery";
import { usePayment } from "@/customer/features/deliveries/usePayment";
import { useSendAgain } from "@/customer/features/deliveries/useSendAgain";
import { useLiveStore } from "@/customer/store/liveStore";
import { useRequestStore } from "@/customer/store/requestStore";
import type { DeliveryPayment } from "@/customer/types/delivery";
import { formatCurrency, formatDate, formatDistance } from "@/utils/formatters";

function paymentLabel({ isPaid, refund }: DeliveryPayment): string {
  if (refund === "sent") return "Refunded";
  if (refund === "on_the_way") return "Refund on its way";
  return isPaid ? "Paid" : "Not paid";
}

export default function DeliveryScreen() {
  const { id, pay: payNow } = useLocalSearchParams<{ id: string; pay?: string }>();
  const { delivery, setDelivery, riderPosition, error, reload } = useDelivery(id);
  const { sendAgain, isSending } = useSendAgain(delivery);
  const payment = usePayment(delivery, setDelivery);
  const startFrom = useRequestStore((s) => s.startFrom);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Straight from the request form: open the payment page without another tap.
  const { pay } = payment;
  const openedFor = useRef<string | null>(null);
  const isUnpaid = delivery?.status === "CREATED";
  useEffect(() => {
    if (payNow !== "now" || !isUnpaid || openedFor.current === id) return;
    openedFor.current = id;
    pay();
  }, [payNow, isUnpaid, id, pay]);

  if (!delivery) {
    if (error) return <LoadProblem message={error} onRetry={reload} />;
    return (
      <Screen hasTitleBar contentContainerStyle={styles.content}>
        <SkeletonCards />
      </Screen>
    );
  }

  const { status, rider, proofOfDelivery: proof } = delivery;
  const isOver = isFinished(status);
  const wasDelivered = status === "DELIVERED";
  const { title, text, color, icon } = describeProgress(delivery);

  const cancel = async () => {
    setIsCancelling(true);
    try {
      const { data } = await deliveriesApi.cancel(id);
      setDelivery(data.data);
      useLiveStore.getState().deliveriesChanged();
    } catch (cancelError) {
      Alert.alert("Couldn't cancel", errorMessage(cancelError));
      reload();
    } finally {
      setIsCancelling(false);
    }
  };

  const cancelText = delivery.payment?.isPaid
    ? `You get all of your ${formatCurrency(delivery.fee)} back, because the parcel hasn't been picked up yet.`
    : "It's free, because the parcel hasn't been picked up yet.";

  const handleCancel = () =>
    Alert.alert("Cancel this delivery?", cancelText, [
      { text: "Keep it", style: "cancel" },
      { text: "Cancel delivery", style: "destructive", onPress: cancel },
    ]);

  const handleSendAgain = () => {
    startFrom(delivery);
    router.push("/customer/send");
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await reload();
    setIsRefreshing(false);
  };

  const canAskAgain = ["rider", "no_rider", "unpaid"].includes(delivery.cancelledBy ?? "");
  const footer = !isOver ? undefined : canAskAgain ? (
    <Button label="Request Again" icon="refresh" onPress={sendAgain} isLoading={isSending} />
  ) : (
    <Button label="Send Again" icon="repeat" variant="outline" onPress={handleSendAgain} />
  );

  return (
    <Screen
      hasTitleBar
      contentContainerStyle={styles.content}
      footer={footer}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
      }
    >
      <ErrorBanner message={error} />
      {!isOver && (
        <View style={styles.map}>
          <RouteMap
            riderTitle="Your rider"
            origin={delivery.pickup.coordinates}
            destination={delivery.dropoff.coordinates}
            riderPosition={riderPosition}
          />
        </View>
      )}

      <View
        style={[styles.progress, { backgroundColor: `${color}12` }]}
        accessibilityLiveRegion="polite"
      >
        {isOver ? (
          <Ionicons name={icon} size={26} color={color} />
        ) : (
          <PulseDot color={color} size={14} />
        )}
        <View style={styles.fill}>
          <Text style={styles.headline}>{title}</Text>
          <Text style={styles.text}>{text}</Text>
        </View>
      </View>

      {isUnpaid && (
        <Reveal>
          <PaymentCard
            delivery={delivery}
            error={payment.error}
            isOpening={payment.isOpening}
            onPay={pay}
          />
        </Reveal>
      )}
      {rider && status !== "CANCELLED" && (
        <Reveal>
          <RiderCard rider={rider} />
        </Reveal>
      )}
      {!isOver && !isUnpaid && (
        <Reveal index={1}>
          <CodeCard delivery={delivery} />
        </Reveal>
      )}

      <Reveal index={2}>
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>{delivery.trackingId}</Text>
          <RouteLine delivery={delivery} />
          <View style={styles.divider} />
          {[
            {
              label: "Parcel",
              value: `${delivery.package.description} × ${delivery.package.quantity}`,
            },
            { label: "Speed", value: delivery.deliveryType === "EXPRESS" ? "Express" : "Standard" },
            { label: "Distance", value: formatDistance(delivery.distanceKm) },
            { label: "Requested", value: formatDate(delivery.createdAt) },
            { label: "Price", value: formatCurrency(delivery.fee) },
            ...(delivery.payment ? [{ label: "Payment", value: paymentLabel(delivery.payment) }] : []),
          ].map(({ label, value }) => (
            <View key={label} style={styles.detail}>
              <Text style={styles.text}>{label}</Text>
              <Text style={styles.value}>{value}</Text>
            </View>
          ))}
        </Card>
      </Reveal>

      {proof && (
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Proof of delivery</Text>
          {proof.photoUrl && (
            <Image
              source={{ uri: proof.photoUrl }}
              style={styles.photo}
              accessibilityLabel="Photo of the delivered parcel"
            />
          )}
          <Text style={styles.text}>
            {proof.recipientName ? `Received by ${proof.recipientName}, ` : "Received "}
            {formatDate(proof.capturedAt)}
          </Text>
        </Card>
      )}

      {((!isOver && !isUnpaid) || wasDelivered) && (
        <Reveal index={3}>
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Progress</Text>
            <DeliveryTimeline currentStatus={status} look={customerStatus} />
          </Card>
        </Reveal>
      )}

      {canCancel(status) && (
        <Text
          style={styles.cancel}
          accessibilityRole="button"
          onPress={isCancelling ? undefined : handleCancel}
        >
          {isCancelling ? "Cancelling…" : "Cancel this delivery"}
        </Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 8, paddingBottom: 24 },
  fill: { flex: 1 },
  map: { height: 230, marginBottom: 12 },
  progress: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
  },
  headline: { fontFamily: fonts.extraBold, fontSize: fontSize.lg, color: colors.textPrimary },
  text: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  card: { marginBottom: 12 },
  cardTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSize.base,
    color: colors.textPrimary,
    marginBottom: 14,
  },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 14 },
  detail: { flexDirection: "row", justifyContent: "space-between", gap: 16, paddingVertical: 4 },
  value: {
    flex: 1,
    textAlign: "right",
    fontFamily: fonts.semiBold,
    fontSize: fontSize.sm,
    color: colors.textPrimary,
  },
  photo: {
    width: "100%",
    aspectRatio: 4 / 3,
    borderRadius: 14,
    marginBottom: 12,
    backgroundColor: colors.border,
  },
  cancel: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize.sm,
    color: colors.error,
    textAlign: "center",
    paddingVertical: 14,
  },
});
