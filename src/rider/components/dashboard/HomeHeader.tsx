import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { GoalRing } from "@/rider/components/earnings/GoalRing";
import { HideMoneyButton } from "@/rider/components/earnings/HideMoneyButton";
import { Money } from "@/rider/components/earnings/Money";
import { Avatar } from "@/components/ui/Avatar";
import { Skeleton } from "@/components/ui/Skeleton";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import type { RiderProfile } from "@/rider/types/rider";

interface HomeHeaderProps {
  rider: RiderProfile;
  /** Null until it has loaded. */
  earnedToday: number | null;
  unread: number;
  /** Sits half over the bottom edge of the blue. */
  children: ReactNode;
}

const OVERLAP = 40;

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function HomeHeader({ rider, earnedToday, unread, children }: HomeHeaderProps) {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.primary, colors.primaryDark]}
        start={{ x: 0.2, y: 0.1 }}
        end={{ x: 1, y: 1.5 }}
        style={styles.blue}
      >
        <View style={styles.top}>
          <Pressable
            onPress={() => router.push("/rider/profile")}
            accessibilityRole="button"
            accessibilityLabel="Your profile"
          >
            <Avatar name={rider.name} photoUrl={rider.photoUrl} size={46} ring />
          </Pressable>
          <View style={styles.greeting}>
            <Text style={styles.greetingText}>{getGreeting()}</Text>
            <Text style={styles.name} numberOfLines={1}>
              Hi, {rider.name.trim().split(" ")[0]}
            </Text>
          </View>
          <Pressable
            style={styles.bell}
            onPress={() => router.push("/notifications")}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
          >
            <Ionicons name="notifications-outline" size={22} color={colors.surface} />
            {unread > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unread > 9 ? "9+" : unread}</Text>
              </View>
            )}
          </Pressable>
        </View>

        <View style={styles.earnings}>
          <View style={styles.today}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Today&apos;s earnings</Text>
              <HideMoneyButton />
            </View>
            {earnedToday === null ? (
              <Skeleton width={150} height={36} style={styles.loading} />
            ) : (
              <Money amount={earnedToday} style={styles.amount} />
            )}
          </View>
          <GoalRing today={earnedToday ?? 0} />
        </View>
      </LinearGradient>
      <View style={styles.over}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginHorizontal: -20, marginBottom: 20 },
  blue: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24 + OVERLAP,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  over: { marginTop: -OVERLAP, paddingHorizontal: 20 },
  top: { flexDirection: "row", alignItems: "center" },
  greeting: { flex: 1, marginHorizontal: 12 },
  greetingText: { fontFamily: fonts.regular, fontSize: fontSize.xs, color: `${colors.surface}CC` },
  name: { fontFamily: fonts.extraBold, fontSize: fontSize.lg, color: colors.surface },
  bell: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: `${colors.surface}26`,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 4,
    borderRadius: 10,
    backgroundColor: colors.error,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { fontFamily: fonts.bold, fontSize: 10, lineHeight: 13, color: colors.surface },
  earnings: { flexDirection: "row", alignItems: "center", marginTop: 22, gap: 16 },
  today: { flex: 1 },
  labelRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  label: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: `${colors.surface}CC` },
  amount: { fontFamily: fonts.extraBold, fontSize: 38, lineHeight: 48, color: colors.surface },
  loading: { marginVertical: 6, backgroundColor: `${colors.surface}40` },
});
