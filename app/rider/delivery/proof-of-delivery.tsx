import { type ReactNode, useState } from "react";
import { View, Text, StyleSheet, Image, Alert, ActivityIndicator, Linking } from "react-native";
import { router, Stack, useLocalSearchParams } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { DeliverySuccess } from "@/rider/components/delivery/DeliverySuccess";
import { Button } from "@/components/ui/Button";
import { CodeField, Field } from "@/components/ui/Field";
import { PressableScale } from "@/components/motion/PressableScale";
import { Reveal } from "@/components/motion/Reveal";
import { Card } from "@/components/ui/Card";
import { Screen } from "@/components/ui/Screen";
import { LoadProblem } from "@/components/ui/Notice";
import { errorMessage } from "@/api/errors";
import { riderStatus, isCarrying } from "@/rider/constants/deliveryStatus";
import { useDelivery } from "@/rider/features/deliveries/useDelivery";
import { useDeliveryActions } from "@/rider/features/deliveries/useDeliveryActions";
import { locationService } from "@/rider/services/location.service";

interface StepProps {
  number: number;
  title: string;
  isDone: boolean;
  children: ReactNode;
}

function Step({ number, title, isDone, children }: StepProps) {
  return (
    <Card style={[styles.step, isDone && styles.stepDone]}>
      <View style={styles.stepHeader}>
        <View style={[styles.stepNumber, isDone && styles.stepNumberDone]}>
          {isDone ? (
            <Ionicons name="checkmark" size={16} color={colors.surface} />
          ) : (
            <Text style={styles.stepNumberText}>{number}</Text>
          )}
        </View>
        <Text style={styles.stepTitle}>{title}</Text>
      </View>
      {children}
    </Card>
  );
}

export default function ProofOfDeliveryScreen() {
  const { deliveryId } = useLocalSearchParams<{ deliveryId: string }>();
  const { delivery, error, reload } = useDelivery(deliveryId);
  const { complete, isBusy } = useDeliveryActions();

  const [otpCode, setOtpCode] = useState("");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [recipientName, setRecipientName] = useState("");
  const [isDone, setIsDone] = useState(false);

  if (!delivery) {
    if (error) return <LoadProblem message={error} onRetry={reload} />;
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (isDone) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false, gestureEnabled: false }} />
        <DeliverySuccess delivery={delivery} />
      </>
    );
  }

  if (!isCarrying(delivery.status)) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.warning} />
        <Text style={styles.emptyText}>This delivery can&apos;t be confirmed now.</Text>
        <Text style={styles.emptySubtext}>Its status is {riderStatus[delivery.status].label}.</Text>
        <Button label="Go Back" variant="outline" onPress={() => router.back()} />
      </View>
    );
  }

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Camera needed", "Allow camera access to take a photo of the delivered package.", [
        { text: "Not now", style: "cancel" },
        { text: "Open Settings", onPress: () => Linking.openSettings() },
      ]);
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.5 });
    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  };

  const otpValid = /^\d{6}$/.test(otpCode);
  const photoValid = photoUri !== null;
  const canSubmit = otpValid && photoValid;

  const handleSubmit = async () => {
    if (!otpValid || !photoUri) return;
    try {
      await complete({
        deliveryId: delivery.id,
        otpCode,
        photoUri,
        recipientName: recipientName.trim() || undefined,
        coordinates: (await locationService.getPosition()) ?? undefined,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setIsDone(true);
    } catch (submitError) {
      Alert.alert("Not confirmed", errorMessage(submitError));
    }
  };

  const submitButton = (
    <Button
      label={
        canSubmit
          ? "Confirm Delivery"
          : !otpValid
            ? "Enter the code to continue"
            : "Add the photo to continue"
      }
      icon={canSubmit ? "checkmark-circle" : undefined}
      onPress={handleSubmit}
      isLoading={isBusy}
      disabled={!canSubmit}
    />
  );

  return (
    <Screen hasTitleBar contentContainerStyle={styles.container} footer={submitButton}>
      <Text style={styles.title}>Hand over {delivery.trackingId}</Text>
      <Text style={styles.subtitle}>
        You need the customer&apos;s 6-digit code and a photo to complete this delivery.
      </Text>

      <Reveal index={1}>
        <Step number={1} title="Enter the Customer's Code" isDone={otpValid}>
          <CodeField
            label={`Ask ${delivery.dropoff.name} for it`}
            value={otpCode}
            onChangeText={setOtpCode}
          />
        </Step>
      </Reveal>

      <Reveal index={2}>
        <Step number={2} title="Take Photo of Package" isDone={photoValid}>
          {photoUri ? (
            <>
              <Image source={{ uri: photoUri }} style={styles.photo} accessibilityLabel="Your photo" />
              <Button
                label="Retake Photo"
                icon="refresh"
                variant="outline"
                size="small"
                onPress={takePhoto}
                style={styles.retake}
              />
            </>
          ) : (
            <PressableScale style={styles.camera} containerStyle={styles.spaced} onPress={takePhoto}>
              <View style={styles.cameraIcon}>
                <Ionicons name="camera" size={26} color={colors.surface} />
              </View>
              <Text style={styles.cameraText}>Tap to take a photo</Text>
              <Text style={styles.cameraHint}>It must clearly show the delivered package</Text>
            </PressableScale>
          )}
        </Step>
      </Reveal>

      <Reveal index={3}>
        <Step number={3} title="Who Received It? (optional)" isDone={recipientName.trim() !== ""}>
          <Field
            label="Name"
            value={recipientName}
            onChangeText={setRecipientName}
            placeholder="Who received the package?"
          />
        </Step>
      </Reveal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: 8, paddingBottom: 24 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
    gap: 12,
    padding: 20,
  },
  emptyText: {
    fontFamily: fonts.medium,
    fontSize: fontSize.base,
    color: colors.textPrimary,
    textAlign: "center",
  },
  emptySubtext: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: "center",
  },
  title: { fontFamily: fonts.extraBold, fontSize: fontSize.xl, color: colors.textPrimary },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 20,
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: 18,
  },
  step: { marginBottom: 14 },
  stepDone: { borderColor: `${colors.success}66` },
  stepHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumberDone: { backgroundColor: colors.success },
  stepNumberText: { fontFamily: fonts.bold, fontSize: fontSize.sm, color: colors.surface },
  stepTitle: { flex: 1, fontFamily: fonts.bold, fontSize: fontSize.base, color: colors.textPrimary },
  spaced: { marginTop: 14 },
  camera: {
    height: 170,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: `${colors.primary}66`,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: `${colors.primary}08`,
  },
  cameraIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  cameraText: { fontFamily: fonts.bold, fontSize: fontSize.sm, color: colors.primary },
  cameraHint: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  photo: { width: "100%", height: 220, borderRadius: 18, marginTop: 14 },
  retake: { marginTop: 10 },
});
