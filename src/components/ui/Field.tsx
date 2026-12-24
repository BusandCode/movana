import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, type TextInputProps, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusReveal } from "@/components/keyboard/KeyboardScrollView";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { toLocalPhone } from "@/utils/formatters";

interface FieldProps extends TextInputProps {
  label: string;
}

export function Field({ label, style, secureTextEntry = false, onFocus, onBlur, ...input }: FieldProps) {
  const [isFocused, setIsFocused] = useState(false);
  const reveal = useFocusReveal();
  const [isShown, setIsShown] = useState(false);

  return (
    <View>
      <Text style={[styles.label, isFocused && styles.labelFocused]}>{label}</Text>
      <View style={[styles.box, isFocused && styles.boxFocused]}>
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={`${colors.textSecondary}AA`}
          {...input}
          secureTextEntry={secureTextEntry && !isShown}
          onFocus={(event) => {
            setIsFocused(true);
            reveal();
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, style]}
        />
        {secureTextEntry && (
          <Pressable
            style={styles.eye}
            onPress={() => setIsShown(!isShown)}
            accessibilityRole="button"
            accessibilityLabel={isShown ? "Hide what I typed" : "Show what I typed"}
          >
            <Ionicons
              name={isShown ? "eye-off-outline" : "eye-outline"}
              size={20}
              color={colors.textSecondary}
            />
          </Pressable>
        )}
      </View>
    </View>
  );
}

type NumberFieldProps = Omit<FieldProps, "keyboardType" | "onChangeText"> & {
  onChangeText: (digits: string) => void;
};

/** Takes digits only, also when something else is pasted in. */
export function NumberField({ onChangeText, ...props }: NumberFieldProps) {
  return (
    <Field
      {...props}
      keyboardType="number-pad"
      onChangeText={(text) => onChangeText(text.replace(/\D/g, ""))}
    />
  );
}

/** A Nigerian phone number, always written as 08012345678. */
export function PhoneField({ onChangeText, ...props }: Omit<NumberFieldProps, "maxLength">) {
  return (
    <NumberField
      placeholder="08012345678"
      autoComplete="tel"
      {...props}
      onChangeText={(digits) => onChangeText(toLocalPhone(digits))}
    />
  );
}

/** Six large digits, filled in by the phone when it recognises the code. */
export function CodeField(props: Omit<NumberFieldProps, "maxLength">) {
  return (
    <NumberField
      placeholder="123456"
      autoComplete="one-time-code"
      {...props}
      maxLength={6}
      style={styles.code}
    />
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize.sm,
    color: colors.textPrimary,
    marginTop: 16,
    marginBottom: 6,
  },
  labelFocused: { color: colors.primary },
  box: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  boxFocused: { borderColor: colors.primary },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    color: colors.textPrimary,
  },
  eye: { width: 48, height: 52, alignItems: "center", justifyContent: "center" },
  code: { fontFamily: fonts.bold, fontSize: 26, letterSpacing: 10, textAlign: "center" },
});
