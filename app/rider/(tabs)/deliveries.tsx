import { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { deliveriesApi } from "@/rider/api/endpoints/deliveries.api";
import type { HistoryFilter } from "@/rider/api/types/delivery.types";
import { DeliveryCard } from "@/rider/components/delivery/DeliveryCard";
import { Reveal } from "@/components/motion/Reveal";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorBanner, LoadProblem } from "@/components/ui/Notice";
import { Screen } from "@/components/ui/Screen";
import { SkeletonCards } from "@/components/ui/Skeleton";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { useDebounced } from "@/hooks/useDebounced";
import { usePages } from "@/hooks/usePages";

const FILTERS: { label: string; outcome: HistoryFilter["outcome"] }[] = [
  { label: "All", outcome: undefined },
  { label: "Delivered", outcome: "delivered" },
  { label: "Cancelled", outcome: "cancelled" },
];
const PAGE_SIZE = 20;

export default function DeliveriesScreen() {
  const [text, setText] = useState("");
  const [outcome, setOutcome] = useState<HistoryFilter["outcome"]>();
  const search = useDebounced(text.trim());
  const isNarrowed = search !== "" || outcome !== undefined;

  const loadPage = useCallback(
    (page: number) => deliveriesApi.getHistory(page, { search, outcome }),
    [search, outcome],
  );
  const { items, error, isLoading, refresh, loadMore } = usePages(loadPage);

  return (
    <Screen scroll={false}>
      <View style={styles.top}>
        <Text style={styles.title}>Deliveries</Text>
        <View style={styles.search}>
          <Ionicons name="search" size={18} color={colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            value={text}
            onChangeText={setText}
            placeholder="Tracking number, name or address"
            placeholderTextColor={colors.textSecondary}
            accessibilityLabel="Search deliveries"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            maxLength={60}
          />
          {text !== "" && (
            <Pressable
              onPress={() => setText("")}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <Ionicons name="close-circle" size={19} color={colors.textSecondary} />
            </Pressable>
          )}
        </View>
        <View style={styles.filters}>
          {FILTERS.map((filter) => {
            const isChosen = filter.outcome === outcome;
            return (
              <Pressable
                key={filter.label}
                onPress={() => setOutcome(filter.outcome)}
                style={[styles.filter, isChosen && styles.filterChosen]}
                accessibilityRole="button"
                accessibilityState={{ selected: isChosen }}
              >
                <Text style={[styles.filterText, isChosen && styles.filterTextChosen]}>
                  {filter.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {error && items.length === 0 ? (
        <LoadProblem message={error} onRetry={refresh} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          refreshing={false}
          onRefresh={refresh}
          onEndReached={loadMore}
          renderItem={({ item, index }) => (
            <Reveal index={index % PAGE_SIZE}>
              <DeliveryCard delivery={item} onPress={() => router.push(`/rider/delivery/${item.id}`)} />
            </Reveal>
          )}
          ListHeaderComponent={<ErrorBanner message={error} />}
          ListEmptyComponent={
            isLoading ? (
              <SkeletonCards />
            ) : (
              <EmptyState
                icon={isNarrowed ? "search-outline" : "cube-outline"}
                title={isNarrowed ? "Nothing found" : "No deliveries yet"}
                message={
                  isNarrowed
                    ? "Try another search or filter."
                    : "Deliveries you finish will be listed here."
                }
              />
            )
          }
          ListFooterComponent={
            isLoading && items.length > 0 ? <ActivityIndicator color={colors.primary} /> : undefined
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12, gap: 14 },
  title: { fontFamily: fonts.extraBold, fontSize: fontSize.xxl, color: colors.textPrimary },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    height: 50,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  searchInput: {
    flex: 1,
    height: 48,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    color: colors.textPrimary,
  },
  filters: { flexDirection: "row", gap: 8 },
  filter: {
    height: 40,
    justifyContent: "center",
    paddingHorizontal: 18,
    borderRadius: 20,
    backgroundColor: `${colors.primary}0D`,
  },
  filterChosen: { backgroundColor: colors.primary },
  filterText: { fontFamily: fonts.semiBold, fontSize: fontSize.sm, color: colors.primary },
  filterTextChosen: { color: colors.surface },
  list: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 24 },
});
