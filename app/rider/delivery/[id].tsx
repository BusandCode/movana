import { Alert, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { errorMessage } from "@/api/errors";
import { ContactButtons } from "@/components/delivery/ContactButtons";
import { DeliveryTimeline } from "@/components/delivery/DeliveryTimeline";
import { Reveal } from "@/components/motion/Reveal";
import { SlideToConfirm } from "@/rider/components/motion/SlideToConfirm";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { LoadProblem } from "@/components/ui/Notice";
import { Screen } from "@/components/ui/Screen";
import { SkeletonCards } from "@/components/ui/Skeleton";
import { StatusPill } from "@/components/ui/StatusPill";
import { colors } from "@/constants/colors";
import { type DeliveryStatusType, isFinished } from "@/constants/deliveryStatus";
import { riderStatus, isCarrying, isOffer, NEXT_STEP } from "@/rider/constants/deliveryStatus";
import { fonts, fontSize } from "@/constants/typography";
import { useDelivery } from "@/rider/features/deliveries/useDelivery";
import { useDeliveryActions } from "@/rider/features/deliveries/useDeliveryActions";
import type { ContactPoint } from "@/types/delivery";
import { formatCurrency, formatDistance } from "@/utils/formatters";

interface StopCardProps {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  stop: ContactPoint;
  /** Where the rider is heading now. */
  isNext: boolean;
}

function StopCard({ title, icon, stop, isNext }: StopCardProps) {
  return (
    <Card style={[styles.card, isNext && styles.cardNext]}>
      <View style={styles.stop}>
        <View style={[styles.stopIcon, isNext && styles.stopIconNext]}>
          <Ionicons name={icon} size={20} color={isNext ? colors.surface : colors.primary} />
        </View>
        <View style={styles.fill}>
          <Text style={styles.label}>{isNext ? `${title} · heading here` : title}</Text>
          <Text style={styles.name}>{stop.name}</Text>
          <Text style={styles.address}>{stop.address}</Text>
        </View>
      </View>
      <ContactButtons name={stop.name} phone={stop.phone} />
    </Card>
  );
}

export default function DeliveryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { delivery, setDelivery, error, reload } = useDelivery(id);
  const { accept, reject, updateStatus, isBusy } = useDeliveryActions();

  if (!delivery) {
    if (error) return <LoadProblem message={error} onRetry={reload} />;
    return (
      <Screen hasTitleBar contentContainerStyle={styles.content}>
        <SkeletonCards />
      </Screen>
    );
  }

  const wasDelivered = delivery.status === "DELIVERED";
  const payLabel = wasDelivered ? "You earned" : isFinished(delivery.status) ? "Not paid" : "You earn";
  const isOpenOffer = isOffer(delivery.status);
  const nextStep = NEXT_STEP[delivery.status];
  const hasParcel = isCarrying(delivery.status);

  const attempt = async (work: () => Promise<void>) => {
    try {
      await work();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (actionError) {
      Alert.alert("Couldn't update", errorMessage(actionError));
      reload();
    }
  };

  const moveTo = (status: DeliveryStatusType) =>
    attempt(async () => setDelivery(await updateStatus(delivery.id, status)));

  const openWithDelivery = (
    pathname: "/rider/delivery/navigate" | "/rider/delivery/proof-of-delivery",
  ) => router.push({ pathname, params: { deliveryId: delivery.id } });

  const handleReject = () =>
    attempt(async () => {
      await reject(delivery.id);
      router.back();
    });

  const stop = () =>
    attempt(async () => {
      if (hasParcel) return setDelivery(await updateStatus(delivery.id, "FAILED"));
      await updateStatus(delivery.id, "CANCELLED");
      router.back(); // it belongs to other riders now
    });

  const handleStop = () => {
    Alert.alert(
      "Stop this delivery?",
      hasParcel
        ? "It will end here, and it counts against your success rate. Please return the parcel. This can't be undone."
        : "It goes to another rider, and it counts against your success rate. This can't be undone.",
      [
        { text: "Keep delivering", style: "cancel" },
        { text: "Stop delivery", style: "destructive", onPress: stop },
      ],
    );
  };

  const footer = isOpenOffer ? (
    <View style={styles.answers}>
      <Button
        label="Reject"
        variant="outline"
        onPress={handleReject}
        disabled={isBusy}
        style={styles.fill}
      />
      <Button
        label="Accept Delivery"
        onPress={() => attempt(async () => setDelivery(await accept(delivery.id)))}
        isLoading={isBusy}
        style={styles.accept}
      />
    </View>
  ) : nextStep ? (
    <>
      <Button
        label="Navigate"
        icon="navigate"
        variant="outline"
        size="small"
        onPress={() => openWithDelivery("/rider/delivery/navigate")}
      />
      {nextStep.status === "DELIVERED" ? (
        <Button
          label={nextStep.label}
          icon="checkmark-circle"
          onPress={() => openWithDelivery("/rider/delivery/proof-of-delivery")}
        />
      ) : (
        <SlideToConfirm
          label={nextStep.label}
          onConfirm={() => moveTo(nextStep.status)}
          isLoading={isBusy}
        />
      )}
    </>
  ) : undefined;

  return (
    <Screen hasTitleBar contentContainerStyle={styles.content} footer={footer}>
      <Reveal>
        <View style={styles.header}>
          <View style={styles.fill}>
            <Text style={styles.label}>{payLabel}</Text>
            <Text style={styles.money}>{formatCurrency(delivery.riderEarnings)}</Text>
            <Text style={styles.address}>
              {delivery.trackingId} · {formatDistance(delivery.distanceKm)}
            </Text>
          </View>
          <StatusPill status={delivery.status} look={riderStatus} />
        </View>
      </Reveal>

      {isFinished(delivery.status) && (
        <View
          style={[
            styles.banner,
            { backgroundColor: `${wasDelivered ? colors.success : colors.error}14` },
          ]}
        >
          <Ionicons
            name={wasDelivered ? "checkmark-circle" : "close-circle"}
            size={22}
            color={wasDelivered ? colors.success : colors.error}
          />
          <Text style={[styles.bannerText, { color: wasDelivered ? colors.success : colors.error }]}>
            {wasDelivered
              ? "Delivery completed"
              : `This delivery was ${riderStatus[delivery.status].label.toLowerCase()}, so it wasn't paid`}
          </Text>
        </View>
      )}

      <Reveal index={1}>
        <StopCard
          title="Pickup"
          icon="storefront-outline"
          stop={delivery.pickup}
          isNext={nextStep !== undefined && !isCarrying(delivery.status)}
        />
      </Reveal>
      <Reveal index={2}>
        <StopCard
          title="Drop-off"
          icon="location-outline"
          stop={delivery.dropoff}
          isNext={isCarrying(delivery.status)}
        />
      </Reveal>
      <Reveal index={3}>
        <Card style={styles.card}>
          <View style={styles.stop}>
            <View style={styles.stopIcon}>
              <Ionicons name="cube-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.fill}>
              <Text style={styles.label}>Package</Text>
              <Text style={styles.name}>{delivery.package.description}</Text>
              <Text style={styles.address}>Quantity: {delivery.package.quantity}</Text>
              {delivery.deliveryType === "EXPRESS" && (
                <Text style={styles.express}>Express: please deliver this one first</Text>
              )}
            </View>
          </View>
        </Card>
      </Reveal>
      {(wasDelivered || !isFinished(delivery.status)) && (
        <Reveal index={4}>
          <Card style={styles.card}>
            <Text style={styles.sectionTitle}>Progress</Text>
            <DeliveryTimeline currentStatus={delivery.status} look={riderStatus} />
          </Card>
        </Reveal>
      )}

      {nextStep && (
        <Text
          style={styles.stopLink}
          accessibilityRole="button"
          onPress={isBusy ? undefined : handleStop}
        >
          I can&apos;t complete this delivery
        </Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 8, paddingBottom: 24 },
  fill: { flex: 1 },
  header: { flexDirection: "row", alignItems: "flex-start", marginBottom: 16 },
  label: { fontFamily: fonts.semiBold, fontSize: fontSize.xs, color: colors.primary },
  money: { fontFamily: fonts.extraBold, fontSize: 34, lineHeight: 42, color: colors.textPrimary },
  name: { fontFamily: fonts.bold, fontSize: fontSize.base, color: colors.textPrimary, marginTop: 1 },
  address: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 1,
  },
  express: { fontFamily: fonts.bold, fontSize: fontSize.sm, color: colors.warning, marginTop: 4 },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 16,
    marginBottom: 12,
  },
  bannerText: { flex: 1, fontFamily: fonts.semiBold, fontSize: fontSize.sm },
  card: { marginBottom: 12 },
  cardNext: { borderColor: colors.primary, borderWidth: 1.5 },
  stop: { flexDirection: "row", gap: 12 },
  stopIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: `${colors.primary}12`,
    alignItems: "center",
    justifyContent: "center",
  },
  stopIconNext: { backgroundColor: colors.primary },
  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSize.base,
    color: colors.textPrimary,
    marginBottom: 14,
  },
  answers: { flexDirection: "row", gap: 10 },
  accept: { flex: 2 },
  stopLink: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize.sm,
    color: colors.error,
    textAlign: "center",
    paddingVertical: 14,
  },
});
