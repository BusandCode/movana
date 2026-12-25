import { useEffect } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { CountUp } from "@/rider/components/motion/CountUp";
import { useGlide, useMotionValue, useReducedMotion } from "@/components/motion/motion";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { useEarnings } from "@/rider/features/earnings/useEarnings";
import { useEarningsSettings } from "@/rider/store/earningsSettingsStore";
import type { Delivery } from "@/rider/types/delivery";
import { formatCurrency } from "@/utils/formatters";

const TICK_LENGTH = 60;

function Tick() {
  const reduced = useReducedMotion();
  const drawn = useGlide(1, 800);
  const pop = useMotionValue(0);

  useEffect(() => {
    Animated.spring(pop, {
      toValue: 1,
      speed: reduced ? 1000 : 8,
      bounciness: reduced ? 0 : 14,
      useNativeDriver: true,
    }).start();
  }, [pop, reduced]);

  return (
    <View style={styles.tickArea}>
      {[1.75, 1.35].map((scale) => (
        <Animated.View
          key={scale}
          style={[styles.halo, { transform: [{ scale: Animated.multiply(pop, scale) }] }]}
        />
      ))}
      <Animated.View style={[styles.tick, { transform: [{ scale: pop }] }]}>
        <Svg width={64} height={64} viewBox="0 0 64 64">
          <Path
            d="M16 33 L28 45 L49 21"
            stroke={colors.success}
            strokeWidth={7}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={`${drawn * TICK_LENGTH} ${TICK_LENGTH}`}
            fill="none"
          />
        </Svg>
      </Animated.View>
    </View>
  );
}

/** Shown once the server has accepted the code and photo. */
export function DeliverySuccess({ delivery }: { delivery: Delivery }) {
  const insets = useSafeAreaInsets();
  const { summary } = useEarnings();
  const goal = useEarningsSettings((s) => s.goal);
  const today = summary?.today;

  return (
    <LinearGradient
      colors={[colors.primary, colors.primaryDark]}
      style={[styles.container, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}
    >
      <StatusBar style="light" />
      <View style={styles.middle}>
        <Tick />
        <Reveal index={3} style={styles.center}>
          <Text style={styles.title} accessibilityRole="header">
            Delivered!
          </Text>
          <Text style={styles.subtitle}>{delivery.trackingId}</Text>
        </Reveal>
        <Reveal index={5} style={styles.center}>
          <Text style={styles.label}>You earned</Text>
          <CountUp value={delivery.riderEarnings} format={formatCurrency} style={styles.amount} />
          {today !== undefined && (
            <Text style={styles.today}>
              {formatCurrency(today)} today{goal ? ` of your ${formatCurrency(goal)} goal` : ""}
            </Text>
          )}
        </Reveal>
      </View>
      <Button
        label="Back to Home"
        icon="home"
        onPress={() => router.dismissTo("/rider")}
        variant="light"
      />
    </LinearGradient>
  );
}

const TICK = 112;

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24 },
  middle: { flex: 1, alignItems: "center", justifyContent: "center", gap: 28 },
  center: { alignItems: "center" },
  tickArea: { width: TICK * 1.8, height: TICK * 1.8, alignItems: "center", justifyContent: "center" },
  halo: {
    position: "absolute",
    width: TICK,
    height: TICK,
    borderRadius: TICK / 2,
    backgroundColor: `${colors.surface}1F`,
  },
  tick: {
    width: TICK,
    height: TICK,
    borderRadius: TICK / 2,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontFamily: fonts.extraBold, fontSize: 32, color: colors.surface },
  subtitle: { fontFamily: fonts.medium, fontSize: fontSize.base, color: `${colors.surface}CC` },
  label: { fontFamily: fonts.medium, fontSize: fontSize.base, color: `${colors.surface}CC` },
  amount: { fontFamily: fonts.extraBold, fontSize: 52, lineHeight: 64, color: colors.surface },
  today: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize.sm,
    color: `${colors.surface}CC`,
    marginTop: 6,
  },
});
