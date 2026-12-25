import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { useRequestStore } from "@/customer/store/requestStore";

const MOST = 50;

/** What is being sent, and how many. */
export function ParcelForm() {
  const { description, quantity } = useRequestStore((s) => s.draft);
  const change = useRequestStore((s) => s.change);

  const buttons = [
    { icon: "remove", label: "One less", next: quantity - 1, isOff: quantity <= 1 },
    { icon: "add", label: "One more", next: quantity + 1, isOff: quantity >= MOST },
  ] as const;
  const [less, more] = buttons.map(({ icon, label, next, isOff }) => (
    <Pressable
      key={icon}
      disabled={isOff}
      onPress={() => {
        Haptics.selectionAsync();
        change({ quantity: next });
      }}
      style={[styles.button, isOff && styles.off]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Ionicons name={icon} size={20} color={colors.primary} />
    </Pressable>
  ));

  return (
    <Card style={styles.card}>
      <Text style={styles.title}>Parcel</Text>
      <Field
        label="What are you sending?"
        value={description}
        onChangeText={(next) => change({ description: next })}
        placeholder="A pair of shoes in a box"
        maxLength={200}
      />
      <View style={styles.row}>
        <Text style={styles.label}>How many items?</Text>
        {less}
        <Text style={styles.quantity}>{quantity}</Text>
        {more}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 14 },
  title: { fontFamily: fonts.bold, fontSize: fontSize.lg, color: colors.textPrimary },
  row: { flexDirection: "row", alignItems: "center", marginTop: 16 },
  label: { flex: 1, fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textPrimary },
  button: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: `${colors.primary}12`,
  },
  off: { opacity: 0.4 },
  quantity: {
    width: 48,
    textAlign: "center",
    fontFamily: fonts.bold,
    fontSize: fontSize.lg,
    color: colors.textPrimary,
  },
});
