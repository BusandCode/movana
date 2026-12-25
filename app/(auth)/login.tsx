import { useState } from "react";
import { Image, Keyboard, StyleSheet, Text } from "react-native";
import { Link } from "expo-router";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { ErrorBanner } from "@/components/ui/Notice";
import { Screen } from "@/components/ui/Screen";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { useAuth } from "@/features/auth/useAuth";
import { check, loginSchema } from "@/utils/validators";

export default function LoginScreen() {
  const [phoneOrEmail, setPhoneOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, isSubmitting, error, setError } = useAuth();

  const handleLogin = () => {
    Keyboard.dismiss();
    const { values, problem } = check(loginSchema, { phoneOrEmail, password });
    if (!values) return setError(problem);
    login(values.phoneOrEmail, values.password);
  };

  return (
    <Screen contentContainerStyle={styles.container}>
      <Image
        source={require("../../assets/images/movana.png")}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.title}>Welcome Back!</Text>
      <Text style={styles.subtitle}>Sign in to send or deliver.</Text>
      <Reveal>
        <Card style={styles.card}>
          <ErrorBanner message={error} />

          <Field
            label="Phone Number or Email"
            placeholder="08012345678 or you@example.com"
            value={phoneOrEmail}
            onChangeText={setPhoneOrEmail}
            autoCapitalize="none"
            autoComplete="username"
          />
          <Field
            label="Password"
            placeholder="••••••••"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            autoComplete="current-password"
            onSubmitEditing={handleLogin}
          />
          <Link href="/(auth)/forgot-password" style={styles.forgotLink}>
            Forgot password?
          </Link>

          <Button
            label="Sign In"
            onPress={handleLogin}
            isLoading={isSubmitting}
            style={{ marginTop: 8 }}
          />
        </Card>
      </Reveal>

      <Link href="/(auth)/welcome" style={styles.registerLink}>
        <Text style={styles.registerText}>
          New to Movana? <Text style={styles.registerHighlight}>Create an account</Text>
        </Text>
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  logo: { width: 290, height: 200, alignSelf: "center" },
  title: {
    fontFamily: fonts.extraBold,
    fontSize: fontSize.xxl,
    color: colors.textPrimary,
    textAlign: "center",
    marginTop: -60,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    color: colors.textSecondary,
    textAlign: "center",
    marginBottom: 24,
  },
  card: { paddingTop: 4, paddingBottom: 20 },
  forgotLink: {
    alignSelf: "flex-end",
    paddingVertical: 12,
    fontFamily: fonts.semiBold,
    fontSize: fontSize.sm,
    color: colors.primary,
  },
  registerLink: { marginTop: 24, alignSelf: "center" },
  registerText: { fontFamily: fonts.regular, color: colors.textSecondary, fontSize: fontSize.base },
  registerHighlight: { fontFamily: fonts.semiBold, color: colors.primary },
});
