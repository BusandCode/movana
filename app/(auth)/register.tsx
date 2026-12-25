import { useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Link, useLocalSearchParams } from "expo-router";
import type { RiderRegistrationPayload } from "@/api/endpoints/auth.api";
import { Button } from "@/components/ui/Button";
import { Field, PhoneField } from "@/components/ui/Field";
import { ErrorBanner } from "@/components/ui/Notice";
import { Screen } from "@/components/ui/Screen";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { useAuth } from "@/features/auth/useAuth";
import { VEHICLE_TYPES } from "@/rider/types/rider";
import { check, registerSchema, riderRegisterSchema } from "@/utils/validators";

export default function RegisterScreen() {
  // Chosen on the welcome screen.
  const isRider = useLocalSearchParams<{ as?: string }>().as === "rider";
  const [form, setForm] = useState<RiderRegistrationPayload>({
    name: "",
    email: "",
    phone: "",
    password: "",
    vehicleType: "motorcycle",
  });
  const { registerCustomer, registerRider, isSubmitting, error, setError } = useAuth();

  const update = (change: Partial<RiderRegistrationPayload>) => {
    setError(null);
    setForm((current) => ({ ...current, ...change }));
  };

  const handleRegister = () => {
    if (isRider) {
      const { values, problem } = check(riderRegisterSchema, form);
      return values ? registerRider(values) : setError(problem);
    }
    const { values, problem } = check(registerSchema, form);
    return values ? registerCustomer(values) : setError(problem);
  };

  return (
    <Screen contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Image
          source={require("../../assets/images/movana.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.title}>{isRider ? "Create Rider Account" : "Create Your Account"}</Text>
        <Text style={styles.subtitle}>
          {isRider ? "Start earning on your own schedule." : "Send parcels and follow them live."}
        </Text>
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

      {isRider && (
        <>
          <Text style={styles.vehicleLabel}>Vehicle Type</Text>
          <View style={styles.vehicleRow}>
            {VEHICLE_TYPES.map((type) => (
              <TouchableOpacity
                key={type}
                onPress={() => update({ vehicleType: type })}
                style={[styles.vehicleChip, form.vehicleType === type && styles.vehicleChipActive]}
              >
                <Text
                  style={[
                    styles.vehicleChipText,
                    form.vehicleType === type && styles.vehicleChipTextActive,
                  ]}
                >
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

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
  vehicleLabel: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    color: colors.textPrimary,
    marginTop: 16,
    marginBottom: 6,
  },
  vehicleRow: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
    marginTop: 4,
  },
  vehicleChip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  vehicleChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  vehicleChipText: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textTransform: "capitalize",
  },
  vehicleChipTextActive: {
    color: "#FFFFFF",
  },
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
