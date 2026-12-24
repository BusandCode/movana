import {
  ActivityIndicator,
  StyleSheet,
  type StyleProp,
  Text,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PressableScale } from "@/components/motion/PressableScale";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "outline" | "danger" | "light";
  size?: "default" | "small";
  icon?: keyof typeof Ionicons.glyphMap;
  isLoading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export function Button({
  label,
  onPress,
  variant = "primary",
  size = "default",
  icon,
  isLoading = false,
  disabled = false,
  style,
  textStyle,
}: ButtonProps) {
  const isDisabled = disabled || isLoading;
  const color = variant === "outline" || variant === "light" ? colors.primary : colors.surface;

  return (
    <PressableScale
      onPress={onPress}
      disabled={isDisabled}
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      containerStyle={style}
      style={[
        styles.base,
        size === "small" && styles.baseSmall,
        variantStyles[variant],
        isDisabled && styles.disabled,
      ]}
    >
      {isLoading ? (
        <ActivityIndicator color={color} />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={size === "small" ? 16 : 20} color={color} />}
          <Text style={[styles.label, size === "small" && styles.labelSmall, { color }, textStyle]}>
            {label}
          </Text>
        </>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 54,
    borderRadius: 16,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  baseSmall: { height: 46, borderRadius: 14, paddingHorizontal: 14 },
  label: { fontFamily: fonts.bold, fontSize: fontSize.base },
  labelSmall: { fontSize: fontSize.sm },
  disabled: { opacity: 0.5 },
});

const variantStyles: Record<NonNullable<ButtonProps["variant"]>, ViewStyle> = {
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.primaryDark },
  danger: { backgroundColor: colors.error },
  /** For blue backgrounds. */
  light: { backgroundColor: colors.surface },
  outline: {
    backgroundColor: `${colors.primary}0D`,
    borderWidth: 1.5,
    borderColor: `${colors.primary}33`,
  },
};
