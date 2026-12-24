import { StyleSheet, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";

/** A problem shown inside a form or list. */
export function ErrorBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <View style={styles.banner} accessibilityRole="alert">
      <Text style={styles.bannerText}>{message}</Text>
    </View>
  );
}

/** Fills the screen when there is nothing to show without the data. */
export function LoadProblem({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View style={styles.center}>
      <Text style={styles.message}>{message}</Text>
      <Button label="Try Again" onPress={onRetry} variant="outline" />
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: "#FDECEC",
    borderWidth: 1,
    borderColor: "#F5B5B5",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 16,
  },
  bannerText: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: "#C0392B" },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    padding: 24,
    backgroundColor: colors.background,
  },
  message: {
    fontFamily: fonts.medium,
    fontSize: fontSize.base,
    color: colors.textPrimary,
    textAlign: "center",
  },
});
