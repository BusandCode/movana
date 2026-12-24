import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { PressableScale } from "@/components/motion/PressableScale";
import { Reveal } from "@/components/motion/Reveal";
import { Avatar } from "@/components/ui/Avatar";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";

interface HomeHeaderProps {
  name: string;
  unread: number;
  onSend: () => void;
}

export function HomeHeader({ name, unread, onSend }: HomeHeaderProps) {
  return (
    <LinearGradient
      colors={[colors.primary, colors.primaryDark]}
      start={{ x: 0.2, y: 0.1 }}
      end={{ x: 1, y: 1.5 }}
      style={styles.header}
    >
      <View style={styles.top}>
        <Avatar name={name} size={44} ring />
        <Text style={styles.hello} numberOfLines={1}>
          Hi, {name.split(" ")[0]}
        </Text>
        <Pressable
          onPress={() => router.push("/notifications")}
          style={styles.bell}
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

      <Text style={styles.title}>What are you sending today?</Text>

      <Reveal>
        <PressableScale style={styles.send} onPress={onSend} accessibilityLabel="Send a parcel">
          <View style={styles.sendIcon}>
            <Ionicons name="cube" size={24} color={colors.surface} />
          </View>
          <View style={styles.fill}>
            <Text style={styles.sendTitle}>Send a parcel</Text>
            <Text style={styles.sendText}>See the price before you confirm</Text>
          </View>
          <Ionicons name="arrow-forward" size={22} color={colors.primary} />
        </PressableScale>
      </Reveal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: {
    marginHorizontal: -20,
    marginBottom: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 26,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  top: { flexDirection: "row", alignItems: "center", gap: 12 },
  hello: { flex: 1, fontFamily: fonts.bold, fontSize: fontSize.lg, color: colors.surface },
  bell: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: `${colors.surface}26`,
  },
  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 5,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.error,
  },
  badgeText: { fontFamily: fonts.bold, fontSize: 11, color: colors.surface },
  title: {
    fontFamily: fonts.extraBold,
    fontSize: 30,
    lineHeight: 37,
    color: colors.surface,
    marginTop: 22,
    marginBottom: 18,
    maxWidth: 280,
  },
  send: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  sendIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
  },
  sendTitle: { fontFamily: fonts.extraBold, fontSize: fontSize.lg, color: colors.textPrimary },
  sendText: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textSecondary },
});
