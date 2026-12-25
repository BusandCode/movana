import { useEffect } from "react";
import { Animated, StyleSheet } from "react-native";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useMotionValue, useReducedMotion } from "@/components/motion/motion";
import { colors } from "@/constants/colors";
import { fonts } from "@/constants/typography";

const TABS = [
  { name: "index", title: "Home", icon: "home" },
  { name: "deliveries", title: "Deliveries", icon: "cube" },
  { name: "earnings", title: "Earnings", icon: "wallet" },
  { name: "profile", title: "Profile", icon: "person" },
] as const;

type TabIconName = (typeof TABS)[number]["icon"];

/** Fills in and lifts a little when its tab is open. */
function TabIcon({ icon, isOpen }: { icon: TabIconName; isOpen: boolean }) {
  const reduced = useReducedMotion();
  const progress = useMotionValue(isOpen ? 1 : 0);

  useEffect(() => {
    Animated.spring(progress, {
      toValue: isOpen ? 1 : 0,
      speed: reduced ? 1000 : 20,
      bounciness: reduced ? 0 : 12,
      useNativeDriver: true,
    }).start();
  }, [progress, isOpen, reduced]);

  return (
    <Animated.View
      style={{
        transform: [{ scale: progress.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) }],
      }}
    >
      <Ionicons
        name={isOpen ? icon : `${icon}-outline`}
        size={24}
        color={isOpen ? colors.primary : colors.textSecondary}
      />
    </Animated.View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: styles.bar,
        tabBarLabelStyle: styles.label,
      }}
    >
      {TABS.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{ title, tabBarIcon: ({ focused }) => <TabIcon icon={icon} isOpen={focused} /> }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: { borderTopColor: colors.border, backgroundColor: colors.surface },
  label: { fontFamily: fonts.semiBold, fontSize: 11 },
});
