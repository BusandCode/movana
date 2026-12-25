import { useCallback, useState } from "react";
import { Alert, Keyboard, StyleSheet, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import { BottomSheet } from "@/rider/components/motion/BottomSheet";
import { PressableScale } from "@/components/motion/PressableScale";
import { Button } from "@/components/ui/Button";
import { NumberField } from "@/components/ui/Field";
import { ErrorBanner } from "@/components/ui/Notice";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { useEarningsSettings } from "@/rider/store/earningsSettingsStore";
import { formatCurrency } from "@/utils/formatters";
import { check } from "@/utils/validators";
import { goalSchema } from "@/rider/utils/validators";

const SUGGESTIONS = [5000, 10000, 20000];

export function GoalSheet() {
  const { goal, change, editGoal } = useEarningsSettings();
  const [amount, setAmount] = useState(goal ? String(goal) : "");
  const [error, setError] = useState<string | null>(null);

  const close = useCallback(() => {
    Keyboard.dismiss();
    editGoal(false);
  }, [editGoal]);

  const save = async (next: number | null) => {
    try {
      await change({ goal: next });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      close();
    } catch {
      Alert.alert("Goal not saved", "It will be forgotten when the app closes. Please try again.");
    }
  };

  const enter = (next: string) => {
    setAmount(next);
    setError(null);
  };

  const submit = () => {
    const { values, problem } = check(goalSchema, { goal: amount });
    if (!values) return setError(problem);
    save(values.goal);
  };

  return (
    <BottomSheet onClose={close}>
      <Text style={styles.title}>Daily Goal</Text>
      <Text style={styles.message}>How much would you like to earn each day?</Text>
      <NumberField
        label="Goal in naira"
        value={amount}
        onChangeText={enter}
        placeholder="10000"
        maxLength={7}
      />
      <View style={styles.suggestions}>
        {SUGGESTIONS.map((value) => (
          <PressableScale
            key={value}
            containerStyle={styles.fill}
            style={[styles.chip, amount === String(value) && styles.chipActive]}
            onPress={() => enter(String(value))}
          >
            <Text style={[styles.chipText, amount === String(value) && styles.chipTextActive]}>
              {formatCurrency(value)}
            </Text>
          </PressableScale>
        ))}
      </View>
      <ErrorBanner message={error} />
      <Button label="Save Goal" onPress={submit} />
      {goal !== null && (
        <Text style={styles.remove} accessibilityRole="button" onPress={() => save(null)}>
          Remove goal
        </Text>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  title: { fontFamily: fonts.extraBold, fontSize: fontSize.xl, color: colors.textPrimary },
  message: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  suggestions: { flexDirection: "row", gap: 10, marginTop: 12, marginBottom: 20 },
  chip: {
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  chipActive: { borderColor: colors.primary, backgroundColor: `${colors.primary}12` },
  chipText: { fontFamily: fonts.semiBold, fontSize: fontSize.sm, color: colors.textSecondary },
  chipTextActive: { color: colors.primary },
  remove: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize.sm,
    color: colors.error,
    textAlign: "center",
    paddingTop: 16,
    paddingBottom: 4,
  },
});
