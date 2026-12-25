import { useCallback, useEffect, useState } from "react";
import { Alert, Keyboard, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { payoutsApi } from "@/rider/api/endpoints/payouts.api";
import { errorMessage } from "@/api/errors";
import { BottomSheet } from "@/rider/components/motion/BottomSheet";
import { Button } from "@/components/ui/Button";
import { NumberField } from "@/components/ui/Field";
import { ErrorBanner } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { useWalletStore } from "@/rider/store/walletStore";
import type { BankInfo, Wallet } from "@/rider/types/wallet";
import { formatCurrency } from "@/utils/formatters";
import { newRequestKey } from "@/utils/requestKey";
import { check } from "@/utils/validators";
import { withdrawSchema } from "@/rider/utils/validators";

export function WithdrawSheet({ wallet }: { wallet: Wallet }) {
  const { showWithdraw, refresh } = useWalletStore();
  // One key for as long as the panel is open, so trying again can't withdraw twice.
  const [requestKey] = useState(newRequestKey);
  const [account, setAccount] = useState<BankInfo | null>(null);
  const [amount, setAmount] = useState(String(wallet.balance));
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const close = useCallback(() => {
    Keyboard.dismiss();
    showWithdraw(false);
  }, [showWithdraw]);

  const loadAccount = useCallback(async () => {
    try {
      const { data } = await payoutsApi.getBankInfo();
      setAccount(data.data);
    } catch (loadError) {
      setError(errorMessage(loadError));
    }
  }, []);

  useEffect(() => {
    loadAccount();
  }, [loadAccount]);

  const openBankInfo = () => {
    close();
    router.push("/rider/onboarding/bank-info");
  };

  const withdraw = async () => {
    const { values, problem } = check(withdrawSchema(wallet), { amount });
    if (!values) return setError(problem);
    setIsSending(true);
    setError(null);
    try {
      const { data } = await payoutsApi.withdraw({ amount: values.amount, requestKey });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      close();
      const { amount: sent, bankName, accountEnding } = data.data;
      Alert.alert(
        "On its way",
        `${formatCurrency(sent)} is going to your ${bankName} account ending ${accountEnding}. We'll tell you when it arrives.`,
      );
      refresh().catch((refreshError: unknown) => console.warn(errorMessage(refreshError)));
    } catch (sendError) {
      setError(errorMessage(sendError));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <BottomSheet onClose={close}>
      <Text style={styles.title}>Withdraw</Text>
      <Text style={styles.text}>You have {formatCurrency(wallet.balance)}. There is no fee.</Text>

      {!account ? (
        !error && <Skeleton height={64} borderRadius={16} style={styles.account} />
      ) : account.isVerified ? (
        <>
          <View style={[styles.account, styles.accountBox]}>
            <Ionicons name="business-outline" size={22} color={colors.primary} />
            <View style={styles.fill}>
              <Text style={styles.name}>{account.accountName}</Text>
              <Text style={styles.text}>
                {account.bankName} ••{account.accountNumber.slice(-4)}
              </Text>
            </View>
            <Text style={styles.link} accessibilityRole="button" onPress={openBankInfo}>
              Change
            </Text>
          </View>
          <NumberField
            label="Amount in naira"
            value={amount}
            onChangeText={(next) => {
              setAmount(next);
              setError(null);
            }}
            maxLength={8}
          />
        </>
      ) : (
        <Text style={[styles.text, styles.account]}>
          Add the bank account your money should go to. We check the name on it with your bank.
        </Text>
      )}

      <View style={styles.end}>
        <ErrorBanner message={error} />
        {!account ? (
          error && (
            <Button
              label="Try Again"
              variant="outline"
              onPress={() => {
                setError(null);
                loadAccount();
              }}
            />
          )
        ) : account.isVerified ? (
          <Button label="Withdraw" onPress={withdraw} isLoading={isSending} />
        ) : (
          <Button label="Add Bank Account" onPress={openBankInfo} />
        )}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  title: { fontFamily: fonts.extraBold, fontSize: fontSize.xl, color: colors.textPrimary },
  text: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  account: { marginTop: 16 },
  accountBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: `${colors.primary}0D`,
  },
  name: { fontFamily: fonts.bold, fontSize: fontSize.base, color: colors.textPrimary },
  link: { fontFamily: fonts.bold, fontSize: fontSize.sm, color: colors.primary, padding: 6 },
  end: { marginTop: 20 },
});
