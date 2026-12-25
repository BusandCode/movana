import { useState } from "react";
import { Alert, StyleSheet, Text } from "react-native";
import { router } from "expo-router";
import { authApi } from "@/api/endpoints/auth.api";
import { errorMessage } from "@/api/errors";
import { Button } from "@/components/ui/Button";
import { CodeField } from "@/components/ui/Field";
import { ErrorBanner } from "@/components/ui/Notice";
import { Screen } from "@/components/ui/Screen";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { useAuthStore } from "@/store/authStore";
import { check, codeSchema } from "@/utils/validators";

export default function VerifyEmailScreen() {
  const { customer, rider, setCustomer, setRider } = useAuthStore();
  const email = customer?.email ?? rider?.email;
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState<"verify" | "send" | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!email) return null;

  const submit = async (action: "verify" | "send", request: () => Promise<void>) => {
    setBusy(action);
    setError(null);
    try {
      await request();
    } catch (submitError) {
      setError(errorMessage(submitError));
    } finally {
      setBusy(null);
    }
  };

  const verify = () => {
    const { values, problem } = check(codeSchema, { code });
    if (!values) return setError(problem);
    submit("verify", async () => {
      await authApi.verifyEmail(values.code);
      if (customer) setCustomer({ ...customer, isEmailVerified: true });
      if (rider) setRider({ ...rider, isEmailVerified: true });
      router.back();
    });
  };

  const send = () =>
    submit("send", async () => {
      await authApi.sendEmailCode();
      Alert.alert("Code sent", `Check ${email}. The code works for 15 minutes.`);
    });

  return (
    <Screen hasTitleBar contentContainerStyle={styles.container}>
      <Text style={styles.text}>
        Confirm {email} so you can get back into your account if you forget your password. We sent a
        6-digit code when you signed up.
      </Text>
      <ErrorBanner message={error} />
      <CodeField label="Code" value={code} onChangeText={setCode} />
      <Button
        label="Confirm Email"
        onPress={verify}
        isLoading={busy === "verify"}
        disabled={busy === "send"}
        style={styles.button}
      />
      <Button
        label="Send a New Code"
        variant="outline"
        onPress={send}
        isLoading={busy === "send"}
        disabled={busy === "verify"}
        style={styles.second}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24 },
  text: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 20,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  button: { marginTop: 24 },
  second: { marginTop: 12 },
});
