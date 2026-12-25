import { StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { PressableScale } from "@/components/motion/PressableScale";
import { Card } from "@/components/ui/Card";
import { Field, PhoneField } from "@/components/ui/Field";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { type StopName, useRequestStore } from "@/customer/store/requestStore";

const TEXT = {
  pickup: { title: "Pickup", choose: "Where do we collect it?", person: "Who gives it to the rider?" },
  dropoff: { title: "Drop-off", choose: "Where is it going?", person: "Who receives it?" },
} as const;

/** One end of the journey: the place, and who the rider meets there. */
export function StopForm({ stop }: { stop: StopName }) {
  const { place, name, phone } = useRequestStore((s) => s.draft[stop]);
  const changeStop = useRequestStore((s) => s.changeStop);
  const { title, choose, person } = TEXT[stop];
  const color = stop === "pickup" ? colors.primary : colors.error;

  return (
    <Card style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <PressableScale
        style={styles.place}
        onPress={() => router.push({ pathname: "/customer/send/place", params: { stop } })}
        accessibilityLabel={place ? `Change ${title}: ${place.address}` : `Choose ${title}`}
      >
        <View style={[styles.icon, { backgroundColor: `${color}14` }]}>
          <Ionicons name="location" size={20} color={color} />
        </View>
        <Text style={[styles.address, !place && styles.empty]} numberOfLines={2}>
          {place?.address ?? choose}
        </Text>
        <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
      </PressableScale>
      <Field
        label={person}
        value={name}
        onChangeText={(next) => changeStop(stop, { name: next })}
        placeholder="Full name"
        maxLength={80}
      />
      <PhoneField
        label="Their phone number"
        value={phone}
        onChangeText={(next) => changeStop(stop, { phone: next })}
        autoComplete="off"
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 14 },
  title: { fontFamily: fonts.bold, fontSize: fontSize.lg, color: colors.textPrimary, marginBottom: 10 },
  place: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    minHeight: 64,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  icon: { width: 40, height: 40, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  address: { flex: 1, fontFamily: fonts.semiBold, fontSize: fontSize.sm, color: colors.textPrimary },
  empty: { color: colors.textSecondary },
});
