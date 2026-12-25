import { StyleSheet, Text, View } from "react-native";
import { ContactButtons } from "@/components/delivery/ContactButtons";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import type { DeliveryRider } from "@/customer/types/delivery";

const capitalised = (text: string) => text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();

/** Who is carrying the parcel, how to recognise them and how to reach them. */
export function RiderCard({ rider }: { rider: DeliveryRider }) {
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <Avatar name={rider.name} photoUrl={rider.photoUrl} size={54} />
        <View style={styles.fill}>
          <Text style={styles.label}>Your rider</Text>
          <Text style={styles.name}>{rider.name}</Text>
          {rider.vehicleType && <Text style={styles.vehicle}>{capitalised(rider.vehicleType)}</Text>}
        </View>
        {!!rider.plateNumber && (
          <View style={styles.plate} accessibilityLabel={`Plate number ${rider.plateNumber}`}>
            <Text style={styles.plateText}>{rider.plateNumber}</Text>
          </View>
        )}
      </View>
      {rider.phone && <ContactButtons name={rider.name} phone={rider.phone} />}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 12 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  fill: { flex: 1 },
  label: { fontFamily: fonts.semiBold, fontSize: fontSize.xs, color: colors.primary },
  name: { fontFamily: fonts.bold, fontSize: fontSize.base, color: colors.textPrimary },
  vehicle: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textSecondary },
  plate: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.textPrimary,
  },
  plateText: { fontFamily: fonts.bold, fontSize: fontSize.sm, color: colors.textPrimary },
});
