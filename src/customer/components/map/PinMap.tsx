import { type ComponentRef, type Ref, useImperativeHandle, useRef } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import MapView, { PROVIDER_GOOGLE } from "react-native-maps";
import { colors } from "@/constants/colors";
import type { Coordinates } from "@/types/delivery";

const PIN = 44;
const NEAR = { latitudeDelta: 0.008, longitudeDelta: 0.008 };
const FAR = { latitudeDelta: 0.12, longitudeDelta: 0.12 };

export interface PinMapHandle {
  goTo: (place: Coordinates) => void;
}

interface PinMapProps {
  ref?: Ref<PinMapHandle>;
  start: Coordinates;
  /** False when the start is only a guess, so the map shows more around it. */
  isStartKnown: boolean;
  onMoved: (pin: Coordinates) => void;
}

/** A map that moves under a pin in the middle. */
export function PinMap({ ref, start, isStartKnown, onMoved }: PinMapProps) {
  const map = useRef<ComponentRef<typeof MapView>>(null);

  useImperativeHandle(ref, () => ({
    goTo: (place) => map.current?.animateToRegion({ ...place, ...NEAR }, 600),
  }));

  return (
    <View style={styles.fill}>
      <MapView
        ref={map}
        // Apple Maps on iPhone, which needs no key.
        provider={Platform.OS === "android" ? PROVIDER_GOOGLE : undefined}
        style={StyleSheet.absoluteFill}
        initialRegion={{ ...start, ...(isStartKnown ? NEAR : FAR) }}
        onRegionChangeComplete={({ latitude, longitude }) => onMoved({ latitude, longitude })}
        rotateEnabled={false}
        pitchEnabled={false}
      />
      <View style={styles.middle} pointerEvents="none">
        <Ionicons name="location" size={PIN} color={colors.error} style={styles.pin} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  middle: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  // The tip of the pin marks the place, not its middle.
  pin: { marginBottom: PIN },
});
