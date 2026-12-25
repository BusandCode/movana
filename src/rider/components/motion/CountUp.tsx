import { Text, type StyleProp, type TextStyle } from "react-native";
import { useGlide } from "@/components/motion/motion";

interface CountUpProps {
  value: number;
  format?: (value: number) => string;
  style?: StyleProp<TextStyle>;
}

/** A number that counts up to its value. Screen readers hear only the final one. */
export function CountUp({ value, format = String, style }: CountUpProps) {
  const shown = useGlide(value, 900);
  return (
    <Text style={style} numberOfLines={1} adjustsFontSizeToFit accessibilityLabel={format(value)}>
      {format(Math.round(shown))}
    </Text>
  );
}
