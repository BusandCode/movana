import { StyleSheet, Text, View, Alert, TouchableOpacity } from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { router, useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import Constants from "expo-constants";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";

import { Screen } from "@/components/ui/Screen";
import { Card } from "@/components/ui/Card";
import { Reveal } from "@/components/motion/Reveal";
import { Avatar } from "@/components/ui/Avatar";

import { useAuthStore } from "@/store/authStore";
import { logout } from "@/features/auth/useAuth";

function MenuItem({
  icon,
  label,
  onPress,
  badge,
  destructive = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  badge?: string;
  destructive?: boolean;
}) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.menuItemLeft}>
        <View style={[styles.menuIcon, destructive && styles.menuIconDanger]}>
          <Ionicons name={icon} size={20} color={destructive ? colors.error : colors.primary} />
        </View>
        <Text style={[styles.menuLabel, destructive && styles.menuLabelDanger]}>{label}</Text>
      </View>

      {badge && (
        <View style={styles.menuBadge}>
          <Text style={styles.menuBadgeText}>{badge}</Text>
        </View>
      )}

      <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const customer = useAuthStore((s) => s.customer);
  const isFocused = useIsFocused();

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: logout },
    ]);
  };

  if (!customer) return null;

  return (
    <Screen hasBlueTop contentContainerStyle={styles.container}>
      {isFocused && <StatusBar style="light" />}
      <LinearGradient
        colors={[colors.primary, colors.primaryDark]}
        start={{ x: 0.2, y: 0.1 }}
        end={{ x: 1, y: 1.5 }}
        style={styles.header}
      >
        <Avatar name={customer.name} size={92} ring />
        <Text style={styles.name}>{customer.name}</Text>
        <Text style={styles.contact}>{customer.email}</Text>
        <Text style={styles.contact}>{customer.phone}</Text>
      </LinearGradient>

      <Reveal style={styles.over}>
        <Card style={styles.menuCard}>
          {!customer.isEmailVerified && (
            <>
              <MenuItem
                icon="mail-outline"
                label="Confirm Email"
                onPress={() => router.push("/verify-email")}
                badge="To do"
              />
              <View style={styles.menuDivider} />
            </>
          )}
          <MenuItem
            icon="person-outline"
            label="Edit Name"
            onPress={() => router.push("/customer/edit-name")}
          />
          <View style={styles.menuDivider} />
          <MenuItem
            icon="notifications-outline"
            label="Notifications"
            onPress={() => router.push("/notifications")}
          />
          <View style={styles.menuDivider} />
          <MenuItem
            icon="help-circle-outline"
            label="Help & Support"
            onPress={() => router.push("/help-support")}
          />
          <View style={styles.menuDivider} />
          <MenuItem icon="log-out-outline" label="Log Out" onPress={handleLogout} destructive />
        </Card>
      </Reveal>

      <Text style={styles.version}>Movana v{Constants.expoConfig?.version}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: 32 },
  header: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 60,
    alignItems: "center",
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  name: { fontFamily: fonts.extraBold, fontSize: fontSize.xl, color: colors.surface, marginTop: 8 },
  contact: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: `${colors.surface}CC` },

  over: { marginTop: -36, marginBottom: 16 },

  menuCard: {
    padding: 0,
    overflow: "hidden",
    marginBottom: 20,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  menuIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: `${colors.primary}10`,
    alignItems: "center",
    justifyContent: "center",
  },
  menuIconDanger: {
    backgroundColor: `${colors.error}10`,
  },
  menuLabel: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    color: colors.textPrimary,
  },
  menuLabelDanger: {
    color: colors.error,
  },
  menuBadge: {
    backgroundColor: colors.error,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 18,
    alignItems: "center",
    marginRight: 10,
  },
  menuBadgeText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    color: "#FFFFFF",
  },
  menuDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: 16,
  },

  // Version
  version: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 4,
  },
});
