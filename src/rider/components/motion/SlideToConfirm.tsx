import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Animated, PanResponder, StyleSheet, View } from "react-native";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { useMotionValue, useReducedMotion } from "@/components/motion/motion";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";

interface SlideToConfirmProps {
  label: string;
  onConfirm: () => Promise<void>;
  isLoading?: boolean;
}

const HEIGHT = 60;
const PADDING = 5;
const KNOB = HEIGHT - PADDING * 2;
/** How far along the track counts as meant. */
const ENOUGH = 0.8;

/** A step that can't be taken by accident. With a screen reader, a double tap does it. */
export function SlideToConfirm({ label, onConfirm, isLoading = false }: SlideToConfirmProps) {
  const position = useMotionValue(0);
  const [width, setWidth] = useState(0);
  const travel = Math.max(width - KNOB - PADDING * 2, 1);

  const latest = useRef({ onConfirm, isLoading });
  useEffect(() => {
    latest.current = { onConfirm, isLoading };
  });

  const responder = useMemo(() => {
    const moveTo = (toValue: number) =>
      Animated.spring(position, { toValue, bounciness: 4, useNativeDriver: false }).start();
    const isReady = () => !latest.current.isLoading;
    const release = async (distance: number) => {
      if (distance < travel * ENOUGH) return moveTo(0);
      moveTo(travel);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      await latest.current.onConfirm();
      moveTo(0);
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: isReady,
      onMoveShouldSetPanResponder: isReady,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, { dx }) => position.setValue(Math.min(Math.max(dx, 0), travel)),
      onPanResponderRelease: (_, { dx }) => release(dx),
      onPanResponderTerminate: () => moveTo(0),
    });
  }, [position, travel]);

  const confirmDirectly = () => {
    if (!isLoading) onConfirm();
  };

  return (
    <View
      style={styles.track}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      accessible
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy: isLoading, disabled: isLoading }}
      accessibilityActions={[{ name: "activate" }]}
      onAccessibilityAction={confirmDirectly}
    >
      <Animated.View
        style={[
          styles.trail,
          {
            width: Animated.add(position, KNOB + PADDING * 2),
            opacity: position.interpolate({
              inputRange: [0, 24],
              outputRange: [0, 1],
              extrapolate: "clamp",
            }),
          },
        ]}
      />
      <Animated.Text
        style={[
          styles.label,
          {
            opacity: position.interpolate({
              inputRange: [0, travel * 0.6],
              outputRange: [1, 0],
              extrapolate: "clamp",
            }),
          },
        ]}
        numberOfLines={1}
      >
        {label}
      </Animated.Text>
      <Hint />
      <Animated.View
        {...responder.panHandlers}
        testID="slide-knob"
        style={[styles.knob, { transform: [{ translateX: position }] }]}
      >
        {isLoading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <Ionicons name="arrow-forward" size={22} color={colors.primary} />
        )}
      </Animated.View>
    </View>
  );
}

/** Arrows that shimmer to the right, showing which way to slide. */
function Hint() {
  const reduced = useReducedMotion();
  const progress = useMotionValue(0);
  useEffect(() => {
    if (reduced) return;
    const shimmer = Animated.loop(
      Animated.timing(progress, { toValue: 1, duration: 1500, useNativeDriver: true }),
    );
    shimmer.start();
    return () => shimmer.stop();
  }, [progress, reduced]);

  return (
    <View style={styles.hint} pointerEvents="none">
      {[0, 1, 2].map((index) => (
        <Animated.View
          key={index}
          style={{
            marginLeft: -8,
            opacity: reduced
              ? 0.6
              : progress.interpolate({
                  inputRange: [0, 0.15 + index * 0.2, 0.35 + index * 0.2, 1],
                  outputRange: [0.2, 0.9, 0.2, 0.2],
                }),
          }}
        >
          <Ionicons name="chevron-forward" size={18} color={colors.surface} />
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: HEIGHT,
    borderRadius: HEIGHT / 2,
    backgroundColor: colors.primary,
    justifyContent: "center",
    overflow: "hidden",
  },
  trail: {
    position: "absolute",
    left: 0,
    height: HEIGHT,
    borderRadius: HEIGHT / 2,
    backgroundColor: colors.success,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: fontSize.base,
    color: colors.surface,
    textAlign: "center",
    paddingHorizontal: KNOB + 16,
  },
  hint: { position: "absolute", right: 18, flexDirection: "row" },
  knob: {
    position: "absolute",
    left: PADDING,
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
});
