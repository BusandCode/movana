import { Alert, Linking, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PressableScale } from "@/components/motion/PressableScale";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { toInternational } from "@/utils/formatters";

/** Call, WhatsApp or text someone. Hidden while their number is. */
export function ContactButtons({ name, phone }: { name: string; phone: string }) {
  if (!phone) return null;

  const ways = [
    { label: "Call", icon: "call", url: `tel:${phone}` },
    { label: "WhatsApp", icon: "logo-whatsapp", url: `https://wa.me/${toInternational(phone)}` },
    { label: "SMS", icon: "chatbubble-ellipses", url: `sms:${phone}` },
  ] as const;

  const open = (label: string, url: string) =>
    Linking.openURL(url).catch(() =>
      Alert.alert(`Couldn't open ${label}`, `You can reach ${name} on ${phone}.`),
    );

  return (
    <View style={styles.row}>
      {ways.map(({ label, icon, url }) => (
        <PressableScale
          key={label}
          containerStyle={styles.fill}
          style={styles.button}
          accessibilityLabel={`${label} ${name}`}
          onPress={() => open(label, url)}
        >
          <Ionicons name={icon} size={17} color={colors.primary} />
          <Text style={styles.label}>{label}</Text>
        </PressableScale>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 8, marginTop: 12 },
  fill: { flex: 1 },
  button: {
    height: 44,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: `${colors.primary}0D`,
  },
  label: { fontFamily: fonts.semiBold, fontSize: fontSize.xs, color: colors.primary },
});
