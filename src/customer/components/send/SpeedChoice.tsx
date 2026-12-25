import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import type { Quote } from "@/customer/api/endpoints/deliveries.api";
import { PressableScale } from "@/components/motion/PressableScale";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { useRequestStore } from "@/customer/store/requestStore";
import { formatCurrency } from "@/utils/formatters";

const CHOICES = [
  { type: "STANDARD", title: "Standard", icon: "bicycle", text: "The usual price" },
  { type: "EXPRESS", title: "Express", icon: "flash", text: "Riders put it first" },
] as const;

export function SpeedChoice({ quote }: { quote: Quote | null }) {
  const chosen = useRequestStore((s) => s.draft.deliveryType);
  const change = useRequestStore((s) => s.change);

  return (
    <View style={styles.row}>
      {CHOICES.map(({ type, title, icon, text }) => {
        const isChosen = type === chosen;
        return (
          <PressableScale
            key={type}
            containerStyle={styles.fill}
            style={[styles.choice, isChosen && styles.chosen]}
            onPress={() => {
              Haptics.selectionAsync();
              change({ deliveryType: type });
            }}
            accessibilityLabel={title}
            accessibilityState={{ selected: isChosen }}
          >
            <Ionicons name={icon} size={24} color={isChosen ? colors.primary : colors.textSecondary} />
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.text}>{text}</Text>
            <Text style={styles.price}>{quote ? formatCurrency(quote.fees[type]) : "—"}</Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  row: { flexDirection: "row", gap: 12, marginBottom: 14 },
  choice: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chosen: { borderColor: colors.primary, backgroundColor: `${colors.primary}0A` },
  title: { fontFamily: fonts.bold, fontSize: fontSize.base, color: colors.textPrimary, marginTop: 8 },
  text: { fontFamily: fonts.regular, fontSize: fontSize.xs, color: colors.textSecondary },
  price: { fontFamily: fonts.extraBold, fontSize: fontSize.lg, color: colors.primary, marginTop: 8 },
});
