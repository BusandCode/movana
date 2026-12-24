import { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { Link } from "expo-router";
import type { RegistrationPayload } from "@/api/endpoints/auth.api";
import { Button } from "@/components/ui/Button";
import { Field, PhoneField } from "@/components/ui/Field";
import { ErrorBanner } from "@/components/ui/Notice";
import { Screen } from "@/components/ui/Screen";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { useAuth } from "@/features/auth/useAuth";
import { check, registerSchema } from "@/utils/validators";

export default function RegisterScreen() {
  const [form, setForm] = useState<RegistrationPayload>({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const { register, isSubmitting, error, setError } = useAuth();

  const update = (change: Partial<RegistrationPayload>) => {
    setError(null);
    setForm((current) => ({ ...current, ...change }));
  };

  const handleRegister = () => {
    const { values, problem } = check(registerSchema, form);
    if (!values) return setError(problem);
    register(values);
  };

  return (
    <Screen contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Image
          source={require("../../assets/images/movana.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.title}>Create Your Account</Text>
        <Text style={styles.subtitle}>Send parcels and follow them live.</Text>
      </View>

      <Field
        label="Full Name"
        value={form.name}
        onChangeText={(name) => update({ name })}
        placeholder="Chidinma Okafor"
        autoComplete="name"
      />
      <Field
        label="Email"
        value={form.email}
        onChangeText={(email) => update({ email })}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <PhoneField label="Phone Number" value={form.phone} onChangeText={(phone) => update({ phone })} />
      <Field
        label="Password"
        value={form.password}
        onChangeText={(password) => update({ password })}
        placeholder="••••••••"
        secureTextEntry
        autoComplete="new-password"
      />

      <View style={styles.submit}>
        <ErrorBanner message={error} />
        <Button label="Continue" onPress={handleRegister} isLoading={isSubmitting} />
      </View>

      <Link href="/(auth)/login" style={styles.loginLink}>
        <Text style={styles.loginText}>
          Already have an account? <Text style={styles.loginHighlight}>Sign in</Text>
        </Text>
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    paddingTop: 32,
    flexGrow: 1,
    backgroundColor: colors.background,
  },
  header: {
    alignItems: "center",
    gap: 6,
    marginBottom: 26,
  },
  logo: {
    width: 140,
    height: 80,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: fontSize.lg,
    color: colors.textPrimary,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: "center",
  },
  submit: { marginTop: 28 },
  loginLink: {
    marginTop: 28,
    alignSelf: "center",
    paddingVertical: 10,
  },
  loginText: {
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    fontSize: fontSize.base,
  },
  loginHighlight: {
    fontFamily: fonts.semiBold,
    color: colors.primary,
  },
});
