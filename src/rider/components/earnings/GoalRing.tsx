import { StyleSheet, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PressableScale } from "@/components/motion/PressableScale";
import { ProgressRing } from "@/rider/components/motion/ProgressRing";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { useEarningsSettings } from "@/rider/store/earningsSettingsStore";

/** How much of today's goal is done, for a blue background. Opens the goal when tapped. */
export function GoalRing({ today, size = 84 }: { today: number; size?: number }) {
  const { goal, editGoal } = useEarningsSettings();
  const progress = goal ? today / goal : 0;
  const percent = Math.floor(progress * 100);
  const isReached = progress >= 1;

  return (
    <PressableScale
      onPress={() => editGoal(true)}
      accessibilityLabel={goal ? `Daily goal, ${percent}% done. Change goal` : "Set a daily goal"}
      hitSlop={8}
    >
      <ProgressRing
        progress={progress}
        size={size}
        strokeWidth={7}
        color={colors.surface}
        trackColor={`${colors.surface}33`}
      >
        {isReached ? (
          <Ionicons name="trophy" size={22} color={colors.surface} />
        ) : (
          <Text style={styles.value}>{goal ? `${percent}%` : "+"}</Text>
        )}
        <Text style={styles.label}>{isReached ? "Done!" : goal ? "of goal" : "Set goal"}</Text>
      </ProgressRing>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  value: { fontFamily: fonts.extraBold, fontSize: fontSize.lg, lineHeight: 22, color: colors.surface },
  label: { fontFamily: fonts.semiBold, fontSize: 11, color: colors.surface },
});
