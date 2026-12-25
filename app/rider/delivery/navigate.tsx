import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Linking, Platform, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { colors } from "@/constants/colors";
import { isCarrying } from "@/rider/constants/deliveryStatus";
import { fonts, fontSize } from "@/constants/typography";
import { RouteMap } from "@/components/map/RouteMap";
import { Button } from "@/components/ui/Button";
import { LoadProblem } from "@/components/ui/Notice";
import { useDelivery } from "@/rider/features/deliveries/useDelivery";
import { locationService } from "@/rider/services/location.service";
import type { Coordinates } from "@/types/delivery";

export default function NavigateScreen() {
  const { deliveryId } = useLocalSearchParams<{ deliveryId: string }>();
  const { delivery, error, reload } = useDelivery(deliveryId);
  const [riderPosition, setRiderPosition] = useState<Coordinates | undefined>();

  useEffect(() => {
    let isOpen = true;
    locationService.getPosition().then((position) => {
      if (isOpen && position) setRiderPosition(position);
    });
    return () => {
      isOpen = false;
    };
  }, []);

  if (!delivery) {
    if (error) return <LoadProblem message={error} onRetry={reload} />;
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading delivery details...</Text>
      </View>
    );
  }

  const destination = isCarrying(delivery.status) ? delivery.dropoff : delivery.pickup;

  const openExternalNav = () => {
    const { latitude, longitude } = destination.coordinates;
    const url = Platform.select({
      ios: `maps://app?daddr=${latitude},${longitude}`,
      android: `google.navigation:q=${latitude},${longitude}`,
      default: `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`,
    });
    Linking.openURL(url).catch(() =>
      Alert.alert("Couldn't open maps", "No maps app was found on this phone."),
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.destinationBanner}>
        <Text style={styles.destinationLabel}>Heading to</Text>
        <Text style={styles.destinationName}>{destination.name}</Text>
        <Text style={styles.destinationAddress}>{destination.address}</Text>
      </View>

      <RouteMap
        riderTitle="You"
        origin={delivery.pickup.coordinates}
        destination={delivery.dropoff.coordinates}
        riderPosition={riderPosition}
      />

      <View style={styles.footer}>
        <Button label="Open in Maps App" icon="navigate" onPress={openExternalNav} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
    gap: 12,
  },
  loadingText: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 8,
  },
  destinationBanner: {
    marginBottom: 12,
  },
  destinationLabel: {
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
    color: colors.primary,
    textTransform: "uppercase",
  },
  destinationName: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize.base,
    color: colors.textPrimary,
    marginTop: 2,
  },
  destinationAddress: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  footer: {
    marginTop: 16,
  },
});
