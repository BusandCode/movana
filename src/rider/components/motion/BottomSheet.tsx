import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { Animated, BackHandler, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useKeyboardOverlap, type ViewRef } from "@/components/keyboard/useKeyboardOverlap";
import { useMotionValue, useReducedMotion } from "@/components/motion/motion";
import { colors } from "@/constants/colors";

interface BottomSheetProps {
  children: ReactNode;
  onClose: () => void;
}

/** A panel that slides up over everything. Must be placed at the top of the app, after the screens. */
export function BottomSheet({ children, onClose }: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const progress = useMotionValue(0);
  const area = useRef<ViewRef>(null);
  const keyboard = useKeyboardOverlap(area);

  useEffect(() => {
    Animated.spring(progress, {
      toValue: 1,
      speed: reduced ? 1000 : 14,
      bounciness: reduced ? 0 : 5,
      useNativeDriver: true,
    }).start();
  }, [progress, reduced]);

  useEffect(() => {
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      onClose();
      return true;
    });
    return () => back.remove();
  }, [onClose]);

  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: progress }]}>
        <Pressable style={styles.fill} onPress={onClose} accessibilityLabel="Close" />
      </Animated.View>
      <View
        ref={area}
        collapsable={false}
        style={[styles.bottom, { paddingBottom: keyboard }]}
        pointerEvents="box-none"
      >
        <Animated.View
          style={[
            styles.sheet,
            { paddingBottom: keyboard > 0 ? 16 : insets.bottom + 20 },
            {
              transform: [
                { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [420, 0] }) },
              ],
            },
          ]}
        >
          <View style={styles.handle} />
          {children}
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  backdrop: { backgroundColor: `${colors.primaryDark}99` },
  bottom: { flex: 1, justifyContent: "flex-end" },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  handle: {
    alignSelf: "center",
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.border,
    marginBottom: 16,
  },
});
