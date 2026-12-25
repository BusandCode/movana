import { useState } from "react";
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { ActiveDeliveryCard } from "@/rider/components/dashboard/ActiveDeliveryCard";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import type { Delivery } from "@/rider/types/delivery";

const SCREEN_PADDING = 20;
const GAP = 12;

/** One card at a time, swiped sideways when the rider has several. */
export function ActiveDeliveriesSection({ deliveries }: { deliveries: Delivery[] }) {
  const cardWidth = useWindowDimensions().width - SCREEN_PADDING * 2;
  const step = cardWidth + GAP;
  const [index, setIndex] = useState(0);
  const hasSeveral = deliveries.length > 1;

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>{hasSeveral ? "Active deliveries" : "Active delivery"}</Text>
        {hasSeveral && (
          <Text style={styles.position}>
            {Math.min(index + 1, deliveries.length)} of {deliveries.length}
          </Text>
        )}
      </View>
      <FlatList
        data={deliveries}
        horizontal
        snapToInterval={step}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        keyExtractor={({ id }) => id}
        scrollEventThrottle={32}
        onScroll={({ nativeEvent }) =>
          setIndex(Math.max(0, Math.round(nativeEvent.contentOffset.x / step)))
        }
        renderItem={({ item }) => (
          <View style={{ width: cardWidth }}>
            <ActiveDeliveryCard delivery={item} />
          </View>
        )}
      />
      {hasSeveral && (
        <View style={styles.dots}>
          {deliveries.map(({ id }, dot) => (
            <View key={id} style={[styles.dot, dot === index && styles.dotActive]} />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 24 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  title: { fontFamily: fonts.bold, fontSize: fontSize.lg, color: colors.textPrimary },
  position: { fontFamily: fonts.medium, fontSize: fontSize.xs, color: colors.textSecondary },
  list: { marginHorizontal: -SCREEN_PADDING },
  listContent: { paddingHorizontal: SCREEN_PADDING, gap: GAP },
  dots: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 12 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.border },
  dotActive: { width: 20, backgroundColor: colors.primary },
});
