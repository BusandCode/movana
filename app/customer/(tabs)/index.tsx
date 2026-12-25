import { useCallback, useState } from "react";
import { Pressable, RefreshControl, StyleSheet, Text } from "react-native";
import { router, useFocusEffect, useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { DeliveryCard } from "@/customer/components/delivery/DeliveryCard";
import { HomeHeader } from "@/customer/components/home/HomeHeader";
import { Reveal } from "@/components/motion/Reveal";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorBanner } from "@/components/ui/Notice";
import { Screen } from "@/components/ui/Screen";
import { SkeletonCards } from "@/components/ui/Skeleton";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { useHomeDeliveries } from "@/customer/features/deliveries/useHomeDeliveries";
import { useAuthStore } from "@/store/authStore";
import { useNotificationStore } from "@/store/notificationStore";
import { useRequestStore } from "@/customer/store/requestStore";

export default function HomeScreen() {
  const customer = useAuthStore((s) => s.customer);
  const unread = useNotificationStore((s) => s.unread);
  const openRequest = useRequestStore((s) => s.open);
  const { deliveries, error, reload } = useHomeDeliveries();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const isFocused = useIsFocused();

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await reload();
    setIsRefreshing(false);
  };

  if (!customer) return null;

  const handleSend = () => {
    openRequest(customer);
    router.push("/customer/send");
  };

  const sections = deliveries
    ? [
        { title: "Going on now", items: deliveries.active },
        { title: "Recent", items: deliveries.recent },
      ].filter(({ items }) => items.length > 0)
    : [];

  return (
    <Screen
      hasBlueTop
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.surface} />
      }
    >
      {isFocused && <StatusBar style="light" />}
      <HomeHeader name={customer.name} unread={unread} onSend={handleSend} />
      <ErrorBanner message={error} />

      {!customer.isEmailVerified && (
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

      {!deliveries && !error && <SkeletonCards count={2} />}
      {deliveries && sections.length === 0 && (
        <Card>
          <EmptyState
            icon="cube-outline"
            title="No deliveries yet"
            message="Send your first parcel and follow it here, live."
          />
        </Card>
      )}
      {sections.map(({ title, items }) => (
        <Reveal key={title} style={styles.section}>
          <Text style={styles.sectionTitle}>{title}</Text>
          {items.map((delivery) => (
            <DeliveryCard key={delivery.id} delivery={delivery} />
          ))}
        </Reveal>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 28 },
  section: { marginBottom: 12 },
  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSize.lg,
    color: colors.textPrimary,
    marginBottom: 12,
  },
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
});
