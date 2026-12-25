import { type ComponentRef, useEffect, useRef } from "react";
import { Platform, StyleSheet, View } from "react-native";
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from "react-native-maps";
import { colors } from "@/constants/colors";
import type { Coordinates } from "@/types/delivery";

interface RouteMapProps {
  origin: Coordinates;
  destination: Coordinates;
  riderPosition?: Coordinates;
  /** What the pin at that position is called. */
  riderTitle: string;
}

export function RouteMap({ origin, destination, riderPosition, riderTitle }: RouteMapProps) {
  const map = useRef<ComponentRef<typeof MapView>>(null);
  const hasRider = riderPosition !== undefined;

  // The rider may still be outside what the map shows when they accept.
  useEffect(() => {
    if (!riderPosition) return;
    map.current?.fitToCoordinates([origin, destination, riderPosition], {
      edgePadding: { top: 50, right: 40, bottom: 30, left: 40 },
      animated: true,
    });
    // Only once: after that people may be moving the map themselves.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasRider]);

  const midLat = (origin.latitude + destination.latitude) / 2;
  const midLng = (origin.longitude + destination.longitude) / 2;

  return (
    <View style={styles.container}>
      <MapView
        ref={map}
        // Apple Maps on iPhone, which needs no key.
        provider={Platform.OS === "android" ? PROVIDER_GOOGLE : undefined}
        style={StyleSheet.absoluteFill}
        initialRegion={{
          latitude: midLat,
          longitude: midLng,
          latitudeDelta: Math.abs(origin.latitude - destination.latitude) * 2 + 0.02,
          longitudeDelta: Math.abs(origin.longitude - destination.longitude) * 2 + 0.02,
        }}
      >
        <Marker coordinate={origin} title="Pickup" pinColor={colors.primary} />
        <Marker coordinate={destination} title="Drop-off" pinColor={colors.error} />
        {riderPosition && (
          <Marker coordinate={riderPosition} title={riderTitle} pinColor={colors.success} />
        )}
        <Polyline coordinates={[origin, destination]} strokeColor={colors.primary} strokeWidth={3} />
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, borderRadius: 16, overflow: "hidden" },
});
