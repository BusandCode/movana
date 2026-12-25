import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import type { ContactPoint } from "@/types/delivery";

interface RouteLineProps {
  delivery: { pickup: ContactPoint; dropoff: ContactPoint };
  /** White, for a blue background. */
  isLight?: boolean;
}

/** Pickup joined to drop-off. */
export function RouteLine({ delivery, isLight = false }: RouteLineProps) {
  const color = isLight ? colors.surface : colors.primary;
  const stops = [
    { label: "Pickup", ...delivery.pickup },
    { label: "Drop-off", ...delivery.dropoff },
  ];
  return (
    <View style={styles.row}>
      <View style={styles.markers}>
        <View style={[styles.start, { borderColor: color }]} />
        <View style={[styles.line, { backgroundColor: `${color}55` }]} />
        <Ionicons name="location" size={16} color={color} />
      </View>
      <View style={styles.stops}>
        {stops.map(({ label, name, address }) => (
          <View key={label}>
            <Text style={[styles.name, isLight && styles.nameLight]} numberOfLines={1}>
              {name}
            </Text>
            <Text style={[styles.address, isLight && styles.addressLight]} numberOfLines={1}>
              {address}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 12 },
  markers: { width: 16, alignItems: "center", paddingTop: 5, paddingBottom: 16 },
  start: { width: 12, height: 12, borderRadius: 6, borderWidth: 3 },
  line: { flex: 1, width: 2, marginVertical: 3, borderRadius: 1 },
  stops: { flex: 1, gap: 12 },
  name: { fontFamily: fonts.semiBold, fontSize: fontSize.sm, color: colors.textPrimary },
  nameLight: { color: colors.surface },
  address: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: 1,
  },
  addressLight: { color: `${colors.surface}CC` },
});
