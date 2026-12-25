import { Alert, Share, StyleSheet, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorBanner } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { useDeliveryCode } from "@/customer/features/deliveries/useDeliveryCode";
import type { Delivery } from "@/customer/types/delivery";

/** The six digits that finish the delivery. */
export function CodeCard({ delivery }: { delivery: Delivery }) {
  const { code, error, reload } = useDeliveryCode(delivery.id);

  const share = async () => {
    try {
      await Share.share({
        message: `A parcel is on its way to you with Movana (${delivery.trackingId}). When you have it, give the rider this code: ${code}. Please don't share it before then.`,
      });
    } catch {
      Alert.alert("Couldn't share", `Send this code to ${delivery.dropoff.name} yourself: ${code}`);
    }
  };

  return (
    <Card style={styles.card}>
      <Text style={styles.title}>Delivery code</Text>
      {code ? (
        <View
          style={styles.digits}
          accessible
          accessibilityLabel={`Delivery code ${code.split("").join(" ")}`}
        >
          {code.split("").map((digit, index) => (
            <View key={index} style={styles.digit}>
              <Text style={styles.digitText}>{digit}</Text>
            </View>
          ))}
        </View>
      ) : error ? (
        <ErrorBanner message={error} />
      ) : (
        <Skeleton height={56} borderRadius={14} style={styles.digits} />
      )}
      <Text style={styles.text}>
        Share it with {delivery.dropoff.name}. They give it to the rider only once they have the parcel.
      </Text>
      {error ? (
        <Button label="Try Again" size="small" variant="outline" onPress={reload} />
      ) : (
        <Button label="Share Code" icon="share-outline" size="small" onPress={share} disabled={!code} />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 12, borderColor: `${colors.primary}55`, backgroundColor: "#F3F7FF" },
  title: {
    fontFamily: fonts.bold,
    fontSize: fontSize.base,
    color: colors.textPrimary,
    marginBottom: 12,
  },
  digits: { flexDirection: "row", gap: 8, marginBottom: 12 },
  digit: {
    flex: 1,
    height: 56,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: `${colors.primary}33`,
    backgroundColor: colors.surface,
  },
  digitText: { fontFamily: fonts.extraBold, fontSize: 26, color: colors.primary },
  text: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 20,
    color: colors.textSecondary,
    marginBottom: 14,
  },
});
