import { useCallback, useEffect, useState } from "react";
import { Keyboard, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { payoutsApi } from "@/rider/api/endpoints/payouts.api";
import { errorMessage } from "@/api/errors";
import { Button } from "@/components/ui/Button";
import { Field, NumberField } from "@/components/ui/Field";
import { ErrorBanner, LoadProblem } from "@/components/ui/Notice";
import { Screen } from "@/components/ui/Screen";
import { SkeletonCards } from "@/components/ui/Skeleton";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import type { Bank } from "@/rider/types/wallet";
import { check } from "@/utils/validators";
import { bankAccountSchema } from "@/rider/utils/validators";

export default function BankInfoScreen() {
  const [banks, setBanks] = useState<Bank[] | null>(null);
  const [bank, setBank] = useState<Bank | null>(null);
  const [accountNumber, setAccountNumber] = useState("");
  /** The name the bank gave for exactly what is filled in now. */
  const [accountName, setAccountName] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isChoosing, setIsChoosing] = useState(false);
  const [search, setSearch] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [list, info] = await Promise.all([payoutsApi.getBanks(), payoutsApi.getBankInfo()]);
      const { bankCode, accountNumber: number, accountName: name, isVerified } = info.data.data;
      setBank(list.data.data.find(({ code }) => code === bankCode) ?? null);
      setAccountNumber(number);
      setAccountName(isVerified ? name : null);
      setIsSaved(isVerified);
      setBanks(list.data.data);
    } catch (loadError) {
      setError(errorMessage(loadError));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (!banks) {
    if (error) return <LoadProblem message={error} onRetry={load} />;
    return (
      <Screen hasTitleBar contentContainerStyle={styles.content}>
        <SkeletonCards count={2} />
      </Screen>
    );
  }

  // Whatever was confirmed or wrong was about the old details.
  const changed = () => {
    setAccountName(null);
    setIsSaved(false);
    setError(null);
  };

  const choose = (chosen: Bank) => {
    setBank(chosen);
    setIsChoosing(false);
    setSearch("");
    changed();
  };

  const submit = async () => {
    Keyboard.dismiss();
    const { values, problem } = check(bankAccountSchema, { bankCode: bank?.code ?? "", accountNumber });
    if (!values) return setError(problem);
    setIsBusy(true);
    setError(null);
    try {
      if (accountName) {
        await payoutsApi.saveAccount(values);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.back();
      } else {
        const { data } = await payoutsApi.checkAccount(values);
        setAccountName(data.data.accountName);
      }
    } catch (submitError) {
      setError(errorMessage(submitError));
    } finally {
      setIsBusy(false);
    }
  };

  if (isChoosing) {
    const wanted = search.trim().toLowerCase();
    const found = banks.filter(({ name }) => name.toLowerCase().includes(wanted));
    return (
      <Screen hasTitleBar contentContainerStyle={styles.content}>
        <Field label="Find your bank" value={search} onChangeText={setSearch} placeholder="Bank name" />
        <View style={styles.list}>
          {found.map((item) => (
            <Pressable
              key={item.code}
              style={styles.bank}
              onPress={() => choose(item)}
              accessibilityRole="button"
            >
              <Text style={styles.bankName}>{item.name}</Text>
              {item.code === bank?.code && (
                <Ionicons name="checkmark" size={20} color={colors.primary} />
              )}
            </Pressable>
          ))}
          {found.length === 0 && <Text style={styles.text}>No bank with that name.</Text>}
        </View>
        <Button label="Back" variant="outline" onPress={() => setIsChoosing(false)} />
      </Screen>
    );
  }

  return (
    <Screen hasTitleBar contentContainerStyle={styles.content}>
      <Text style={styles.title}>Where should your money go?</Text>
      <Text style={styles.text}>Your withdrawals are sent to this account.</Text>

      <Text style={styles.label}>Bank</Text>
      <Pressable
        style={styles.select}
        onPress={() => setIsChoosing(true)}
        accessibilityRole="button"
        accessibilityLabel={bank ? `Bank: ${bank.name}. Change` : "Choose your bank"}
      >
        <Text style={[styles.selectText, !bank && styles.placeholder]}>
          {bank?.name ?? "Choose your bank"}
        </Text>
        <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
      </Pressable>

      <NumberField
        label="Account Number"
        value={accountNumber}
        onChangeText={(next) => {
          setAccountNumber(next);
          changed();
        }}
        placeholder="0123456789"
        maxLength={10}
      />

      {accountName && (
        <View style={styles.owner} accessibilityLiveRegion="polite">
          <Ionicons name="shield-checkmark" size={24} color={colors.success} />
          <View style={styles.fill}>
            <Text style={styles.ownerName}>{accountName}</Text>
            <Text style={styles.text}>
              {isSaved ? "Your withdrawals go here." : "Is this you? Only save your own account."}
            </Text>
          </View>
        </View>
      )}

      <View style={styles.end}>
        <ErrorBanner message={error} />
        {!isSaved && (
          <Button
            label={accountName ? "Yes, Save This Account" : "Check Account"}
            onPress={submit}
            isLoading={isBusy}
          />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 12, paddingBottom: 32 },
  fill: { flex: 1 },
  title: { fontFamily: fonts.extraBold, fontSize: fontSize.xl, color: colors.textPrimary },
  text: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  label: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize.sm,
    color: colors.textPrimary,
    marginTop: 20,
    marginBottom: 6,
  },
  select: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 55,
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  selectText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    color: colors.textPrimary,
  },
  placeholder: { color: colors.textSecondary },
  owner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    marginTop: 20,
    borderRadius: 18,
    backgroundColor: `${colors.success}12`,
  },
  ownerName: { fontFamily: fonts.bold, fontSize: fontSize.base, color: colors.textPrimary },
  end: { marginTop: 24 },
  list: { marginVertical: 16 },
  bank: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 52,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  bankName: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: fontSize.base,
    color: colors.textPrimary,
  },
});
