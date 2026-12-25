import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorBanner } from "@/components/ui/Notice";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import type { Delivery } from "@/customer/types/delivery";
import { formatCurrency, formatDate } from "@/utils/formatters";

interface PaymentCardProps {
  delivery: Delivery;
  error: string | null;
  isOpening: boolean;
  onPay: () => void;
}

/** Shown until the delivery is paid for. */
export function PaymentCard({ delivery, error, isOpening, onPay }: PaymentCardProps) {
  const payBefore = delivery.payment?.payBefore;
  return (
    <Card style={styles.card}>
      <Text style={styles.label}>To pay</Text>
      <Text style={styles.amount}>{formatCurrency(delivery.fee)}</Text>
      {payBefore && (
        <Text style={styles.text}>
          Pay before {formatDate(payBefore, "h:mm a")}, or this request closes by itself.
        </Text>
      )}
      <ErrorBanner message={error} />
      <Button label="Pay Now" icon="card-outline" onPress={onPay} isLoading={isOpening} />
      <View style={styles.safe}>
        <Ionicons name="lock-closed-outline" size={14} color={colors.textSecondary} />
        <Text style={styles.safeText}>You pay on Paystack. Movana never sees your card.</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 12, borderColor: `${colors.primary}55` },
  label: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textSecondary },
  amount: { fontFamily: fonts.extraBold, fontSize: 34, lineHeight: 44, color: colors.textPrimary },
  text: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 20,
    color: colors.textSecondary,
    marginBottom: 16,
  },
  safe: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 14,
  },
  safeText: { fontFamily: fonts.regular, fontSize: fontSize.xs, color: colors.textSecondary },
});
