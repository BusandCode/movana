import {
  StyleSheet,
  Text,
  View,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect, useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import Constants from "expo-constants";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useState } from "react";

import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";

import { Screen } from "@/components/ui/Screen";
import { Card } from "@/components/ui/Card";
import { PressableScale } from "@/components/motion/PressableScale";
import { Reveal } from "@/components/motion/Reveal";
import { Avatar } from "@/components/ui/Avatar";
import { ErrorBanner } from "@/components/ui/Notice";

import { useAuthStore } from "@/store/authStore";
import { logout } from "@/features/auth/useAuth";
import { ridersApi } from "@/rider/api/endpoints/riders.api";
import { errorMessage } from "@/api/errors";
import type { RiderProfile } from "@/rider/types/rider";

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

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={styles.statLabel} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export default function ProfileScreen() {
  const rider = useAuthStore((s) => s.rider);
  const setRider = useAuthStore((s) => s.setRider);

  const isFocused = useIsFocused();
  const [isUploading, setIsUploading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setRider(await ridersApi.getProfile());
    } catch (loadError) {
      setError(errorMessage(loadError));
    }
  }, [setRider]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onRefresh = async () => {
    setIsRefreshing(true);
    await load();
    setIsRefreshing(false);
  };

  const changePhoto = async (request: () => Promise<RiderProfile>) => {
    setIsUploading(true);
    try {
      setRider(await request());
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (photoError) {
      Alert.alert("Couldn't change photo", errorMessage(photoError));
    } finally {
      setIsUploading(false);
    }
  };

  const handleChangePhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.6,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (!result.canceled) changePhoto(() => ridersApi.updatePhoto(result.assets[0].uri));
  };

  const handleRemovePhoto = () => {
    if (!rider?.photoUrl) return;
    Alert.alert("Remove Photo", "Are you sure you want to remove your profile photo?", [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => changePhoto(ridersApi.removePhoto) },
    ]);
  };

  /* ------------------------------------------------------------------------ */
  /*                                  LOGOUT                                  */
  /* ------------------------------------------------------------------------ */

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: logout },
    ]);
  };

  if (!rider) return null;

  /* ------------------------------------------------------------------------ */
  /*                                  SCREEN                                  */
  /* ------------------------------------------------------------------------ */

  return (
    <Screen
      hasBlueTop
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} tintColor={colors.surface} />
      }
    >
      {isFocused && <StatusBar style="light" />}
      <LinearGradient
        colors={[colors.primary, colors.primaryDark]}
        start={{ x: 0.2, y: 0.1 }}
        end={{ x: 1, y: 1.5 }}
        style={styles.header}
      >
        <PressableScale
          onPress={handleChangePhoto}
          onLongPress={handleRemovePhoto}
          disabled={isUploading}
          accessibilityLabel="Change your photo. Hold to remove it"
        >
          {isUploading ? (
            <View style={styles.avatarLoading}>
              <ActivityIndicator color={colors.surface} />
            </View>
          ) : (
            <Avatar name={rider.name} photoUrl={rider.photoUrl} size={AVATAR} ring />
          )}
          {!isUploading && (
            <View style={styles.editBadge}>
              <Ionicons name="camera" size={14} color={colors.primary} />
            </View>
          )}
        </PressableScale>
        <Text style={styles.editHint}>Tap to change · Long press to remove</Text>
        <Text style={styles.name}>{rider.name}</Text>
        <Text style={styles.email}>{rider.email}</Text>
        <View style={styles.verified}>
          <Ionicons
            name={rider.isVerified ? "shield-checkmark" : "time-outline"}
            size={14}
            color={colors.surface}
          />
          <Text style={styles.verifiedText}>{rider.isVerified ? "Approved" : "Not approved yet"}</Text>
        </View>
      </LinearGradient>

      <Reveal style={styles.over}>
        <ErrorBanner message={error} />
        <Card style={styles.stats}>
          <Stat label="Deliveries" value={String(rider.totalDeliveriesCompleted)} />
          <View style={styles.statDivider} />
          <Stat label="Success rate" value={`${rider.successRate}%`} />
          <View style={styles.statDivider} />
          <Stat label={rider.vehicle.plateNumber || "Vehicle"} value={rider.vehicle.type} />
        </Card>
      </Reveal>

      <Reveal index={1}>
        <Card style={styles.menuCard}>
          {!rider.isEmailVerified && (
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
            icon="car-outline"
            label="Vehicle Info"
            onPress={() => router.push("/rider/onboarding/vehicle-info")}
          />
          <View style={styles.menuDivider} />

          <MenuItem
            icon="document-text-outline"
            label="Documents"
            onPress={() => router.push("/rider/onboarding/documents-upload")}
          />
          <View style={styles.menuDivider} />

          <MenuItem
            icon="wallet-outline"
            label="Bank Info"
            onPress={() => router.push("/rider/onboarding/bank-info")}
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

      <Text style={styles.version}>Movana Rider v{Constants.expoConfig?.version}</Text>
    </Screen>
  );
}

const AVATAR = 92;

const styles = StyleSheet.create({
  container: { paddingBottom: 32 },

  // Header
  header: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 60,
    alignItems: "center",
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  avatarLoading: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: AVATAR / 2,
    backgroundColor: `${colors.surface}33`,
    alignItems: "center",
    justifyContent: "center",
  },
  editBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  editHint: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    color: `${colors.surface}B3`,
    marginTop: 10,
  },
  name: { fontFamily: fonts.extraBold, fontSize: fontSize.xl, color: colors.surface, marginTop: 8 },
  email: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: `${colors.surface}CC` },
  verified: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: `${colors.surface}26`,
  },
  verifiedText: { fontFamily: fonts.semiBold, fontSize: fontSize.xs, color: colors.surface },

  // Stats
  over: { marginTop: -36, marginBottom: 16 },
  stats: { flexDirection: "row", alignItems: "center" },
  stat: { flex: 1, alignItems: "center", paddingHorizontal: 4 },
  statValue: {
    fontFamily: fonts.extraBold,
    fontSize: fontSize.lg,
    color: colors.textPrimary,
    textTransform: "capitalize",
  },
  statLabel: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statDivider: { width: 1, height: 32, backgroundColor: colors.border },

  // Menu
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
