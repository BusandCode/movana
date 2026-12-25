import { useCallback, useState } from "react";
import { Alert, Linking, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect, useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { ridersApi } from "@/rider/api/endpoints/riders.api";
import { errorMessage } from "@/api/errors";
import { ActiveDeliveriesSection } from "@/rider/components/dashboard/ActiveDeliveriesSection";
import { ApprovalCard } from "@/rider/components/dashboard/ApprovalCard";
import { DonutChart } from "@/rider/components/dashboard/DonutChart";
import { HomeHeader } from "@/rider/components/dashboard/HomeHeader";
import { OnlineSwitch } from "@/rider/components/dashboard/OnlineSwitch";
import { StatsOverviewCard } from "@/rider/components/dashboard/StatsOverviewCard";
import { WeeklyDeliveriesChart } from "@/rider/components/dashboard/WeeklyDeliveriesChart";
import { OfferCard } from "@/rider/components/delivery/OfferCard";
import { Reveal } from "@/components/motion/Reveal";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorBanner } from "@/components/ui/Notice";
import { Screen } from "@/components/ui/Screen";
import { Skeleton, SkeletonCards } from "@/components/ui/Skeleton";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { useApproval } from "@/rider/features/approval/useApproval";
import { refreshActive, refreshOffers } from "@/rider/features/deliveries/deliveryData";
import { useEarnings } from "@/rider/features/earnings/useEarnings";
import { locationService } from "@/rider/services/location.service";
import { useAuthStore } from "@/store/authStore";
import { useDeliveryStore } from "@/rider/store/deliveryStore";
import { useNotificationStore } from "@/store/notificationStore";
import type { RiderPerformance, WeeklyDelivery } from "@/rider/types/rider";

const percent = (value: number, total: number) => (total ? Math.round((value / total) * 100) : 0);

function toBreakdown(p: RiderPerformance) {
  const total = p.onTimeDeliveries + p.lateDeliveries + p.cancelledDeliveries + p.rejectedDeliveries;
  if (total === 0) return null;
  return {
    onTime: percent(p.onTimeDeliveries, total),
    late: percent(p.lateDeliveries, total),
    cancelled: percent(p.cancelledDeliveries, total),
    rejected: percent(p.rejectedDeliveries, total),
  };
}

export default function DashboardScreen() {
  const rider = useAuthStore((s) => s.rider);
  const setRider = useAuthStore((s) => s.setRider);
  const { activeDeliveries, availableOffers } = useDeliveryStore();
  const unread = useNotificationStore((s) => s.unread);
  const { summary: earnings, error: earningsError, reload: reloadEarnings } = useEarnings();
  const approval = useApproval(rider);
  const isFocused = useIsFocused();

  const [performance, setPerformance] = useState<RiderPerformance | null>(null);
  const [weeklyData, setWeeklyData] = useState<WeeklyDelivery[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await Promise.all([
        refreshActive(),
        refreshOffers(),
        useNotificationStore.getState().refreshUnread(),
        ridersApi.getProfile().then(setRider),
        ridersApi.getPerformance().then(({ data }) => setPerformance(data.data)),
        ridersApi.getWeeklyDeliveries().then(({ data }) => setWeeklyData(data.data)),
      ]);
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setIsLoading(false);
    }
  }, [setRider]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([load(), reloadEarnings()]);
    setIsRefreshing(false);
  };

  // Offers are sorted by distance, which needs the rider's position.
  const updateNearbyOffers = async () => {
    await locationService.reportPosition();
    await refreshOffers();
  };

  const toggleAvailability = async (value: boolean) => {
    if (isSwitching) return;
    if (value && rider && !rider.isVerified) {
      Alert.alert("Not yet", "You can go online once your documents are approved.", [
        { text: "OK", style: "cancel" },
        { text: "See Documents", onPress: () => router.push("/rider/onboarding/documents-upload") },
      ]);
      return;
    }
    setIsSwitching(true);
    try {
      if (value && !(await locationService.requestPermission())) {
        Alert.alert(
          "Location needed",
          "Movana uses your location to find deliveries near you and to show customers where their parcel is. Turn it on in settings to go online.",
          [
            { text: "Not now", style: "cancel" },
            { text: "Open Settings", onPress: () => Linking.openSettings() },
          ],
        );
        return;
      }
      setRider(await ridersApi.updateAvailability(value));
      if (value) await updateNearbyOffers();
    } catch (switchError) {
      Alert.alert("Couldn't update", errorMessage(switchError));
    } finally {
      setIsSwitching(false);
    }
  };

  if (!rider) return null;

  const breakdown = performance && toBreakdown(performance);
  const isFirstLoad = isLoading && !performance;
  const averageMinutes = performance?.averageDeliveryTimeMinutes;

  return (
    <Screen
      hasBlueTop
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.surface} />
      }
    >
      {isFocused && <StatusBar style="light" />}
      <HomeHeader rider={rider} earnedToday={earnings?.today ?? null} unread={unread}>
        <OnlineSwitch isOnline={rider.isAvailable} isBusy={isSwitching} onChange={toggleAvailability} />
      </HomeHeader>

      <ErrorBanner message={error ?? earningsError} />

      {approval && <ApprovalCard step={approval} />}

      {!rider.isEmailVerified && (
        <Pressable
          style={styles.emailCard}
          onPress={() => router.push("/verify-email")}
          accessibilityRole="button"
        >
          <Ionicons name="mail-unread-outline" size={20} color={colors.warning} />
          <Text style={styles.emailText}>Confirm your email to protect your account</Text>
          <Text style={styles.emailLink}>Confirm</Text>
        </Pressable>
      )}

      {activeDeliveries.length > 0 && (
        <Reveal>
          <ActiveDeliveriesSection deliveries={activeDeliveries} />
        </Reveal>
      )}

      <View style={styles.titleRow}>
        <Text style={styles.sectionTitle}>New deliveries</Text>
        {availableOffers.length > 0 && (
          <View style={styles.count}>
            <Text style={styles.countText}>{availableOffers.length}</Text>
          </View>
        )}
      </View>
      {isLoading && availableOffers.length === 0 ? (
        <SkeletonCards count={2} />
      ) : availableOffers.length === 0 ? (
        <Card>
          <EmptyState
            icon={rider.isAvailable ? "bicycle-outline" : "moon-outline"}
            title="No new deliveries"
            message={
              rider.isAvailable
                ? "They will appear here as soon as they come in."
                : !rider.isVerified
                  ? "They will appear here once you're approved and online."
                  : "Go online to be told about new deliveries."
            }
          />
        </Card>
      ) : (
        availableOffers.map((offer, index) => (
          <Reveal key={offer.id} index={index}>
            <OfferCard offer={offer} onOpen={() => router.push(`/rider/delivery/${offer.id}`)} />
          </Reveal>
        ))
      )}

      <Text style={[styles.sectionTitle, styles.spaced]}>Your performance</Text>
      <StatsOverviewCard
        stats={[
          {
            icon: "completed",
            color: colors.primary,
            value: rider.totalDeliveriesCompleted,
            label: "Completed",
          },
          {
            icon: "success",
            color: colors.success,
            value: `${rider.successRate}%`,
            label: "Success rate",
            ringProgress: rider.successRate,
          },
          { icon: "active", color: colors.primary, value: activeDeliveries.length, label: "Active" },
          {
            icon: "time",
            color: colors.warning,
            value: averageMinutes ? `${averageMinutes}m` : "—",
            label: "Avg. time",
          },
        ]}
      />

      <Card style={styles.chartCard}>
        {weeklyData ? (
          <WeeklyDeliveriesChart data={weeklyData} />
        ) : (
          <Skeleton height={150} borderRadius={14} />
        )}
      </Card>

      <Card style={styles.chartCard}>
        <Text style={[styles.sectionTitle, styles.cardTitle]}>How your deliveries went</Text>
        {isFirstLoad ? (
          <Skeleton height={128} borderRadius={14} />
        ) : breakdown ? (
          <DonutChart
            segments={[
              { label: "On time", value: breakdown.onTime, color: colors.success },
              { label: "Late", value: breakdown.late, color: colors.warning },
              { label: "Cancelled", value: breakdown.cancelled, color: colors.error },
              { label: "Rejected", value: breakdown.rejected, color: colors.textSecondary },
            ]}
          />
        ) : (
          <EmptyState
            icon="pie-chart-outline"
            title="Nothing to show yet"
            message="Complete your first delivery to see how you're doing."
          />
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 28 },
  emailCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    marginBottom: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: `${colors.warning}66`,
    backgroundColor: `${colors.warning}14`,
  },
  emailText: { flex: 1, fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textPrimary },
  emailLink: { fontFamily: fonts.bold, fontSize: fontSize.sm, color: colors.primary },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  sectionTitle: { fontFamily: fonts.bold, fontSize: fontSize.lg, color: colors.textPrimary },
  spaced: { marginTop: 20, marginBottom: 12 },
  count: {
    minWidth: 26,
    height: 26,
    paddingHorizontal: 8,
    borderRadius: 13,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  countText: { fontFamily: fonts.bold, fontSize: fontSize.xs, color: colors.surface },
  chartCard: { marginBottom: 16 },
  cardTitle: { marginBottom: 14 },
});
