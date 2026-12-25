import { Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/constants/colors";
import { useEarningsSettings } from "@/rider/store/earningsSettingsStore";

export function HideMoneyButton() {
  const { isHidden, change } = useEarningsSettings();
  return (
    <Pressable
      onPress={() => change({ isHidden: !isHidden })}
      hitSlop={14}
      accessibilityRole="button"
      accessibilityLabel={isHidden ? "Show earnings" : "Hide earnings"}
    >
      <Ionicons name={isHidden ? "eye-off-outline" : "eye-outline"} size={20} color={colors.surface} />
    </Pressable>
  );
}
