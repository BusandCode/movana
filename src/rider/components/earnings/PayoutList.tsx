import { StyleSheet, Text, View } from "react-native";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import type { Payout } from "@/rider/types/wallet";
import { formatCurrency, formatDate } from "@/utils/formatters";

const STATUS: Record<Payout["status"], { label: string; color: string }> = {
  PROCESSING: { label: "On its way", color: colors.warning },
  PAID: { label: "Sent", color: colors.success },
  FAILED: { label: "Didn't go through", color: colors.error },
};

/** Past withdrawals, newest first. */
export function PayoutList({ payouts }: { payouts: Payout[] }) {
  return (
    <Card style={styles.card}>
      <Text style={styles.title}>Withdrawals</Text>
      {payouts.length === 0 && <Text style={styles.text}>Nothing yet. They will show here.</Text>}
      {payouts.map(({ id, amount, status, bankName, accountEnding, createdAt }, index) => (
        <View key={id} style={[styles.row, index > 0 && styles.line]}>
          <View style={styles.fill}>
            <Text style={styles.amount}>{formatCurrency(amount)}</Text>
            <Text style={styles.text}>
              {bankName} ••{accountEnding}
            </Text>
            <Text style={styles.text}>
              {status === "FAILED" ? "Back in your balance" : formatDate(createdAt)}
            </Text>
          </View>
          <Badge {...STATUS[status]} />
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingBottom: 8 },
  fill: { flex: 1 },
  title: {
    fontFamily: fonts.bold,
    fontSize: fontSize.base,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 },
  line: { borderTopWidth: 1, borderTopColor: colors.border },
  amount: { fontFamily: fonts.bold, fontSize: fontSize.base, color: colors.textPrimary },
  text: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 20,
    color: colors.textSecondary,
  },
});
