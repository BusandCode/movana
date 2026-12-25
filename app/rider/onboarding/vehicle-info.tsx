import { useState } from "react";
import { StyleSheet, Text, View, TouchableOpacity, Alert } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { Field, NumberField } from "@/components/ui/Field";
import { useAuthStore } from "@/store/authStore";
import { ridersApi } from "@/rider/api/endpoints/riders.api";
import { errorMessage } from "@/api/errors";
import { VEHICLE_TYPES, type VehicleType } from "@/rider/types/rider";

export default function VehicleInfoScreen() {
  const vehicle = useAuthStore((s) => s.rider?.vehicle);
  const setRider = useAuthStore((s) => s.setRider);

  const [vehicleType, setVehicleType] = useState<VehicleType>(vehicle?.type ?? "motorcycle");
  const [plateNumber, setPlateNumber] = useState(vehicle?.plateNumber ?? "");
  const [capacityKg, setCapacityKg] = useState(vehicle?.capacityKg?.toString() ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSave = async () => {
    const capacity = Number(capacityKg);
    if (plateNumber.trim().length < 2) {
      Alert.alert("Plate Number Required", "Please enter your vehicle plate number.");
      return;
    }
    if (!(capacity >= 1 && capacity <= 5000)) {
      Alert.alert("Load Capacity Required", "Enter how much your vehicle can carry, from 1 to 5000 kg.");
      return;
    }

    setIsSubmitting(true);
    try {
      setRider(
        await ridersApi.updateVehicle({
          vehicleType,
          plateNumber: plateNumber.trim(),
          capacityKg: capacity,
        }),
      );
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (error) {
      Alert.alert("Couldn't save", errorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Screen hasTitleBar contentContainerStyle={styles.container}>
      <Text style={styles.title}>Vehicle Information</Text>
      <Text style={styles.subtitle}>
        Update your vehicle details. If you change your vehicle, we check its registration again before
        you can go back online.
      </Text>

      <Text style={styles.label}>Vehicle Type</Text>
      <View style={styles.vehicleRow}>
        {VEHICLE_TYPES.map((type) => (
          <TouchableOpacity
            key={type}
            onPress={() => setVehicleType(type)}
            style={[styles.vehicleChip, vehicleType === type && styles.vehicleChipActive]}
            activeOpacity={0.7}
          >
            <Text style={[styles.vehicleChipText, vehicleType === type && styles.vehicleChipTextActive]}>
              {type}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Field
        label="Plate Number"
        value={plateNumber}
        onChangeText={setPlateNumber}
        placeholder="e.g., LND-234-XY"
        autoCapitalize="characters"
      />

      <NumberField
        label="Load Capacity (kg)"
        value={capacityKg}
        onChangeText={setCapacityKg}
        placeholder="e.g., 25"
        maxLength={4}
      />

      <Button
        label="Save Changes"
        onPress={handleSave}
        isLoading={isSubmitting}
        style={{ marginTop: 24 }}
      />

      <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()} activeOpacity={0.7}>
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
    flexGrow: 1,
    backgroundColor: colors.background,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xl,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: 24,
    lineHeight: 20,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    color: colors.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  vehicleRow: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  vehicleChip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  vehicleChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  vehicleChipText: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textTransform: "capitalize",
  },
  vehicleChipTextActive: {
    color: "#FFFFFF",
  },
  cancelButton: {
    marginTop: 16,
    alignItems: "center",
    paddingVertical: 12,
  },
  cancelText: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
});
