import { useEffect } from "react";
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMotionValue, useReducedMotion } from "@/components/motion/motion";
import { PulseDot } from "@/components/motion/PulseDot";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";

interface OnlineSwitchProps {
  isOnline: boolean;
  isBusy: boolean;
  onChange: (isOnline: boolean) => void;
}

const TRAVEL = 32;

/** The whole card is the switch, so it is easy to hit with one hand. */
export function OnlineSwitch({ isOnline, isBusy, onChange }: OnlineSwitchProps) {
  const reduced = useReducedMotion();
  const position = useMotionValue(isOnline ? 1 : 0);

  useEffect(() => {
    Animated.spring(position, {
      toValue: isOnline ? 1 : 0,
      speed: reduced ? 1000 : 16,
      bounciness: reduced ? 0 : 8,
      useNativeDriver: true,
    }).start();
  }, [position, isOnline, reduced]);

  return (
    <Pressable
      style={styles.card}
      onPress={() => onChange(!isOnline)}
      disabled={isBusy}
      accessibilityRole="switch"
      accessibilityLabel="Available for deliveries"
      accessibilityState={{ checked: isOnline, busy: isBusy, disabled: isBusy }}
    >
      <View style={styles.dot}>
        <PulseDot
          color={isOnline ? colors.success : colors.textSecondary}
          size={12}
          isActive={isOnline}
        />
      </View>
      <View style={styles.text}>
        <Text style={styles.title}>{isOnline ? "You're online" : "You're offline"}</Text>
        <Text style={styles.subtitle}>
          {isOnline ? "Looking for deliveries near you" : "Go online to get deliveries"}
        </Text>
      </View>
      <View style={[styles.track, isOnline && styles.trackOn]}>
        <Animated.View
          style={[
            styles.knob,
            {
              transform: [
                { translateX: position.interpolate({ inputRange: [0, 1], outputRange: [0, TRAVEL] }) },
              ],
            },
          ]}
        >
          {isBusy ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Ionicons name="power" size={18} color={isOnline ? colors.success : colors.textSecondary} />
          )}
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 22,
    backgroundColor: colors.surface,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 5,
  },
  dot: { width: 32, alignItems: "center", marginRight: 8 },
  text: { flex: 1 },
  title: { fontFamily: fonts.extraBold, fontSize: fontSize.lg, color: colors.textPrimary },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: 1,
  },
  track: { width: 72, height: 40, borderRadius: 20, padding: 4, backgroundColor: colors.border },
  trackOn: { backgroundColor: colors.success },
  knob: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
});
