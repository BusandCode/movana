import type { StyleProp, TextStyle } from "react-native";
import { Text } from "react-native";
import { CountUp } from "@/rider/components/motion/CountUp";
import { useEarningsSettings } from "@/rider/store/earningsSettingsStore";
import { formatCurrency } from "@/utils/formatters";

/** What a rider has earned, or dots while they keep it hidden. */
export function Money({ amount, style }: { amount: number; style?: StyleProp<TextStyle> }) {
  const isHidden = useEarningsSettings((s) => s.isHidden);
  if (isHidden) {
    return (
      <Text style={style} accessibilityLabel="Hidden">
        ••••••
      </Text>
    );
  }
  return <CountUp value={amount} format={formatCurrency} style={style} />;
}
