import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useGlide } from "@/components/motion/motion";
import { PulseDot } from "@/components/motion/PulseDot";
import { colors } from "@/constants/colors";
import {
  ACTIVE_STATUS_ORDER,
  type DeliveryStatusType,
  type StatusLook,
  stepIndex,
} from "@/constants/deliveryStatus";
import { fonts, fontSize } from "@/constants/typography";

interface DeliveryTimelineProps {
  currentStatus: DeliveryStatusType;
  look: StatusLook;
}

/** The steps of a delivery. The line fills down to the current one. */
export function DeliveryTimeline({ currentStatus, look }: DeliveryTimelineProps) {
  const current = stepIndex(currentStatus);
  const reached = useGlide(Math.max(current, 0), 900);
  const last = ACTIVE_STATUS_ORDER.length - 1;

  return (
    <View>
      {ACTIVE_STATUS_ORDER.map((status, index) => {
        const isDone = index < current || current === last;
        const isCurrent = index === current && !isDone;
        const filled = Math.min(Math.max(reached - index, 0), 1);
        return (
          <View key={status} style={[styles.row, index < last && styles.rowTall]}>
            <View style={styles.markers}>
              <View style={[styles.dot, isDone && styles.dotDone, isCurrent && styles.dotCurrent]}>
                {isDone && <Ionicons name="checkmark" size={13} color={colors.surface} />}
                {isCurrent && <PulseDot color={colors.primary} size={10} />}
              </View>
              {index < last && (
                <View style={styles.line}>
                  <View style={[styles.lineFilled, { height: `${filled * 100}%` }]} />
                </View>
              )}
            </View>
            <Text style={[styles.label, isDone && styles.labelDone, isCurrent && styles.labelCurrent]}>
              {look[status].label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row" },
  rowTall: { minHeight: 44 },
  markers: { alignItems: "center", width: 24 },
  dot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  dotDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  dotCurrent: { borderColor: colors.primary },
  line: { flex: 1, width: 3, backgroundColor: colors.border },
  lineFilled: { width: 3, backgroundColor: colors.primary },
  label: {
    marginLeft: 12,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  labelDone: { fontFamily: fonts.medium, color: colors.textPrimary },
  labelCurrent: { fontFamily: fonts.bold, color: colors.primary },
});
