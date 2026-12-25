import { useState } from "react";
import { RefreshControl, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { GoalRing } from "@/rider/components/earnings/GoalRing";
import { HideMoneyButton } from "@/rider/components/earnings/HideMoneyButton";
import { Money } from "@/rider/components/earnings/Money";
import { PayoutList } from "@/rider/components/earnings/PayoutList";
import { WalletCard } from "@/rider/components/earnings/WalletCard";
import { Reveal } from "@/components/motion/Reveal";
import { Card } from "@/components/ui/Card";
import { ErrorBanner, LoadProblem } from "@/components/ui/Notice";
import { Screen } from "@/components/ui/Screen";
import { Skeleton } from "@/components/ui/Skeleton";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { useEarnings } from "@/rider/features/earnings/useEarnings";
import { useWallet } from "@/rider/features/earnings/useWallet";
import { useEarningsSettings } from "@/rider/store/earningsSettingsStore";
import { formatCurrency } from "@/utils/formatters";

/** What is left before today's goal. */
function goalMessage(today: number, goal: number | null, isHidden: boolean): string {
  if (!goal) return "Tap the ring to set a daily goal.";
  if (today >= goal) return "You've reached your goal today. Well done!";
  if (isHidden) return "Keep going, you're on your way to today's goal.";
  return `${formatCurrency(goal - today)} to go to reach ${formatCurrency(goal)}.`;
}

export default function EarningsScreen() {
  const { summary, error, reload } = useEarnings();
  const { wallet, error: walletError, reload: reloadWallet } = useWallet();
  const { goal, isHidden } = useEarningsSettings();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([reload(), reloadWallet()]);
    setIsRefreshing(false);
  };

  if (!summary) {
    if (error) return <LoadProblem message={error} onRetry={reload} />;
    return (
      <Screen contentContainerStyle={styles.container}>
        <Text style={styles.title}>Earnings</Text>
        <Skeleton height={190} borderRadius={26} />
        <View style={styles.row}>
          <Skeleton height={120} borderRadius={20} style={styles.half} />
          <Skeleton height={120} borderRadius={20} style={styles.half} />
        </View>
        <Skeleton height={90} borderRadius={20} />
      </Screen>
    );
  }

  const periods = [
    { label: "This week", icon: "calendar-outline", amount: summary.thisWeek },
    { label: "This month", icon: "trending-up-outline", amount: summary.thisMonth },
  ] as const;

  return (
    <Screen
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
      }
    >
      <Text style={styles.title}>Earnings</Text>
      <ErrorBanner message={error ?? walletError} />

      <Reveal>
        <LinearGradient
          colors={[colors.primary, colors.primaryDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1.1, y: 1.4 }}
          style={styles.today}
        >
          <View style={styles.todayRow}>
            <View style={styles.half}>
              <View style={styles.labelRow}>
                <Text style={styles.todayLabel}>Today</Text>
                <HideMoneyButton />
              </View>
              <Money amount={summary.today} style={styles.todayAmount} />
            </View>
            <GoalRing today={summary.today} size={92} />
          </View>
          <View style={styles.goal}>
            <Ionicons name="flag" size={15} color={colors.surface} />
            <Text style={styles.goalText}>{goalMessage(summary.today, goal, isHidden)}</Text>
          </View>
        </LinearGradient>
      </Reveal>

      {wallet ? (
        <Reveal index={1}>
          <WalletCard wallet={wallet} />
        </Reveal>
      ) : (
        !walletError && <Skeleton height={78} borderRadius={20} />
      )}

      <View style={styles.row}>
        {periods.map(({ label, icon, amount }, index) => (
          <Reveal key={label} index={index + 2} style={styles.half}>
            <Card>
              <View style={styles.icon}>
                <Ionicons name={icon} size={19} color={colors.primary} />
              </View>
              <Text style={styles.label}>{label}</Text>
              <Money amount={amount} style={styles.amount} />
            </Card>
          </Reveal>
        ))}
      </View>

      <Reveal index={4}>
        <Card style={styles.lifetime}>
          <View style={[styles.icon, styles.lifetimeIcon]}>
            <Ionicons name="trophy" size={19} color={colors.success} />
          </View>
          <View style={styles.half}>
            <Text style={styles.label}>Lifetime earnings</Text>
            <Money amount={summary.lifetime} style={styles.amount} />
          </View>
        </Card>
      </Reveal>

      {wallet && (
        <Reveal index={5}>
          <PayoutList payouts={wallet.payouts} />
        </Reveal>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: 16, paddingBottom: 32, gap: 16 },
  title: { fontFamily: fonts.extraBold, fontSize: fontSize.xxl, color: colors.textPrimary },
  today: { borderRadius: 26, padding: 20, gap: 18 },
  todayRow: { flexDirection: "row", alignItems: "center", gap: 16 },
  labelRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  todayLabel: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: `${colors.surface}CC` },
  todayAmount: { fontFamily: fonts.extraBold, fontSize: 38, lineHeight: 50, color: colors.surface },
  goal: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 14,
    backgroundColor: `${colors.surface}1F`,
  },
  goalText: { flex: 1, fontFamily: fonts.semiBold, fontSize: fontSize.sm, color: colors.surface },
  row: { flexDirection: "row", gap: 12 },
  half: { flex: 1 },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: `${colors.primary}12`,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  label: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textSecondary },
  amount: {
    fontFamily: fonts.extraBold,
    fontSize: fontSize.xl,
    lineHeight: 30,
    color: colors.textPrimary,
  },
  lifetime: { flexDirection: "row", alignItems: "center", gap: 14 },
  lifetimeIcon: { marginBottom: 0, backgroundColor: `${colors.success}14` },
});
