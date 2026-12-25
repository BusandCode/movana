import { useCallback, useRef } from "react";
import { ActivityIndicator, Keyboard, Pressable, StyleSheet, Text, View } from "react-native";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { PinMap, type PinMapHandle } from "@/customer/components/map/PinMap";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { ErrorBanner } from "@/components/ui/Notice";
import { Screen } from "@/components/ui/Screen";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { usePlacePicker } from "@/customer/features/deliveries/usePlacePicker";
import { useRequestStore } from "@/customer/store/requestStore";
import type { Coordinates } from "@/types/delivery";

export default function PlaceScreen() {
  const params = useLocalSearchParams<{ stop: string }>();
  const stop = params.stop === "dropoff" ? "dropoff" : "pickup";
  const { draft, changeStop } = useRequestStore();
  const map = useRef<PinMapHandle>(null);
  const showOnMap = useCallback((place: Coordinates) => map.current?.goTo(place), []);

  const chosen = draft[stop].place;
  const other = draft[stop === "pickup" ? "dropoff" : "pickup"].place;
  const picker = usePlacePicker({
    chosen,
    near: other?.coordinates ?? null,
    startAtMe: stop === "pickup" && !chosen,
    showOnMap,
  });

  const handleFind = () => {
    Keyboard.dismiss();
    picker.find();
  };

  const handleUse = async () => {
    Keyboard.dismiss();
    const place = await picker.finish();
    if (!place) return;
    changeStop(stop, { place });
    router.back();
  };

  return (
    <Screen
      hasTitleBar
      scroll={false}
      footer={<Button label="Use This Place" onPress={handleUse} isLoading={picker.isBusy} />}
    >
      <Stack.Screen options={{ title: stop === "pickup" ? "Pickup Place" : "Drop-off Place" }} />
      <View style={styles.top}>
        <Field
          label="Type an address, or move the map"
          value={picker.address}
          onChangeText={picker.type}
          placeholder="12 Allen Avenue, Ikeja"
          maxLength={200}
          returnKeyType="search"
          onSubmitEditing={handleFind}
        />
        <Button
          label="Find on Map"
          icon="search"
          size="small"
          variant="outline"
          onPress={handleFind}
          disabled={picker.isBusy}
          style={styles.find}
        />
        <ErrorBanner message={picker.error} />
        {picker.hint && (
          <Text style={styles.hint} accessibilityRole="alert">
            {picker.hint}
          </Text>
        )}
      </View>
      <View style={styles.map}>
        <PinMap
          ref={map}
          start={picker.start}
          isStartKnown={chosen !== null || other !== null}
          onMoved={picker.moved}
        />
        <Pressable
          style={styles.me}
          onPress={() => picker.goToMe(true)}
          disabled={picker.isBusy}
          accessibilityRole="button"
          accessibilityLabel="Use my location"
        >
          {picker.isBusy ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <Ionicons name="locate" size={24} color={colors.primary} />
          )}
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 20 },
  find: { marginTop: 10, marginBottom: 14 },
  hint: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize.sm,
    color: colors.primary,
    textAlign: "center",
    marginBottom: 14,
  },
  map: { flex: 1, overflow: "hidden" },
  me: {
    position: "absolute",
    right: 16,
    bottom: 16,
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
  },
});
