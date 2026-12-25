import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Money } from "@/rider/components/earnings/Money";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { useWalletStore } from "@/rider/store/walletStore";
import type { Wallet } from "@/rider/types/wallet";
import { formatCurrency } from "@/utils/formatters";

/** What the rider can take out, and the button for it. */
export function WalletCard({ wallet }: { wallet: Wallet }) {
  const showWithdraw = useWalletStore((s) => s.showWithdraw);
  const canWithdraw = wallet.balance >= wallet.minimum;
  return (
    <Card>
      <View style={styles.row}>
        <View style={styles.icon}>
          <Ionicons name="wallet" size={22} color={colors.success} />
        </View>
        <View style={styles.fill}>
          <Text style={styles.label}>Ready to withdraw</Text>
          <Money amount={wallet.balance} style={styles.amount} />
        </View>
        <Button
          label="Withdraw"
          size="small"
          onPress={() => showWithdraw(true)}
          disabled={!canWithdraw}
        />
      </View>
      {!canWithdraw && (
        <Text style={styles.note}>
          You can withdraw once you have {formatCurrency(wallet.minimum)} or more.
        </Text>
      )}
      {wallet.isTest && <Text style={styles.test}>Test mode: this isn&apos;t real money.</Text>}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  fill: { flex: 1 },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: `${colors.success}14`,
  },
  label: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textSecondary },
  amount: {
    fontFamily: fonts.extraBold,
    fontSize: fontSize.xl,
    lineHeight: 30,
    color: colors.textPrimary,
  },
  note: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 12,
  },
  test: { fontFamily: fonts.semiBold, fontSize: fontSize.xs, color: colors.warning, marginTop: 12 },
});
