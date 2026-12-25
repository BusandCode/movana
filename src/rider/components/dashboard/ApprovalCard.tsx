import { StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { PressableScale } from "@/components/motion/PressableScale";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import type { ApprovalStep } from "@/rider/features/approval/useApproval";

/** Shown on the home screen until a rider is approved. */
export function ApprovalCard({ step }: { step: ApprovalStep }) {
  const color = step.needsRider ? colors.warning : colors.primary;
  return (
    <PressableScale
      onPress={() => router.push("/rider/onboarding/documents-upload")}
      accessibilityLabel={`${step.title}. Open documents`}
      containerStyle={styles.spaced}
      style={[styles.card, { borderColor: `${color}55`, backgroundColor: `${color}10` }]}
    >
      <View style={[styles.icon, { backgroundColor: `${color}22` }]}>
        <Ionicons
          name={step.needsRider ? "document-text-outline" : "hourglass-outline"}
          size={22}
          color={color}
        />
      </View>
      <View style={styles.fill}>
        <Text style={styles.title}>{step.title}</Text>
        <Text style={styles.text}>{step.text}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  spaced: { marginBottom: 20 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  icon: { width: 44, height: 44, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  fill: { flex: 1 },
  title: { fontFamily: fonts.bold, fontSize: fontSize.base, color: colors.textPrimary },
  text: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 20,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
