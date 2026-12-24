import { useState } from "react";
import { Alert, StyleSheet, Text } from "react-native";
import { router } from "expo-router";
import { authApi } from "@/api/endpoints/auth.api";
import { errorMessage } from "@/api/errors";
import { Button } from "@/components/ui/Button";
import { CodeField, Field } from "@/components/ui/Field";
import { ErrorBanner } from "@/components/ui/Notice";
import { Screen } from "@/components/ui/Screen";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { check, requestResetSchema, resetPasswordSchema } from "@/utils/validators";

export default function ForgotPasswordScreen() {
  const [phoneOrEmail, setPhoneOrEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [hasCode, setHasCode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (request: () => Promise<unknown>, onDone: () => void) => {
    setIsSubmitting(true);
    setError(null);
    try {
      await request();
      onDone();
    } catch (submitError) {
      setError(errorMessage(submitError));
    } finally {
      setIsSubmitting(false);
    }
  };

  const sendCode = () => {
    const { values, problem } = check(requestResetSchema, { phoneOrEmail });
    if (!values) return setError(problem);
    submit(
      () => authApi.requestPasswordReset(values.phoneOrEmail),
      () => setHasCode(true),
    );
  };

  const savePassword = () => {
    const { values, problem } = check(resetPasswordSchema, { phoneOrEmail, code, newPassword });
    if (!values) return setError(problem);
    submit(
      () => authApi.resetPassword(values),
      () => {
        Alert.alert("Password changed", "You can now sign in with your new password.");
        router.back();
      },
    );
  };

  return (
    <Screen contentContainerStyle={styles.container}>
      <Text style={styles.title}>Reset Your Password</Text>
      <Text style={styles.subtitle}>
        {hasCode
          ? "If that account exists, we've emailed it a 6-digit code. It works for 15 minutes."
          : "Enter your phone number or email. We'll send a code to the email on your account."}
      </Text>
      <ErrorBanner message={error} />

      {hasCode ? (
        <>
          <CodeField label="Code" value={code} onChangeText={setCode} />
          <Field
            label="New Password"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
            autoComplete="new-password"
          />
          <Button
            label="Save Password"
            onPress={savePassword}
            isLoading={isSubmitting}
            style={styles.button}
          />
          <Text style={styles.link} onPress={sendCode}>
            Send a new code
          </Text>
        </>
      ) : (
        <>
          <Field
            label="Phone Number or Email"
            value={phoneOrEmail}
            onChangeText={setPhoneOrEmail}
            placeholder="08012345678 or you@example.com"
            autoCapitalize="none"
            autoComplete="username"
          />
          <Button label="Send Code" onPress={sendCode} isLoading={isSubmitting} style={styles.button} />
        </>
      )}
      <Text style={styles.link} onPress={() => router.back()}>
        Back to sign in
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, flexGrow: 1, justifyContent: "center" },
  title: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xl,
    color: colors.textPrimary,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 20,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 16,
  },
  button: { marginTop: 24 },
  link: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize.sm,
    color: colors.primary,
    textAlign: "center",
    paddingVertical: 14,
  },
});
