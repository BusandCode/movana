import { useEffect, useState } from "react";
import { Keyboard, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { deliveriesApi } from "@/customer/api/endpoints/deliveries.api";
import { toApiError } from "@/api/errors";
import { Reveal } from "@/components/motion/Reveal";
import { ParcelForm } from "@/customer/components/send/ParcelForm";
import { SpeedChoice } from "@/customer/components/send/SpeedChoice";
import { StopForm } from "@/customer/components/send/StopForm";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/Notice";
import { Screen } from "@/components/ui/Screen";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { useQuote } from "@/customer/features/deliveries/useQuote";
import { useLiveStore } from "@/customer/store/liveStore";
import { type StopDraft, useRequestStore } from "@/customer/store/requestStore";
import type { ContactPoint, Place } from "@/types/delivery";
import { formatCurrency, formatDistance } from "@/utils/formatters";
import { check } from "@/utils/validators";
import { requestSchema } from "@/customer/utils/validators";

const toStop = ({ place, name, phone }: StopDraft & { place: Place }): ContactPoint => ({
  ...place,
  name: name.trim(),
  phone,
});

export default function SendScreen() {
  const { draft, clear } = useRequestStore();
  const { quote, error: quoteError, reload } = useQuote(draft.pickup.place, draft.dropoff.place);
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const fee = quote?.fees[draft.deliveryType];

  // Whatever was wrong may have just been put right.
  useEffect(() => setError(null), [draft]);

  const send = async () => {
    Keyboard.dismiss();
    const { values, problem } = check(requestSchema, draft);
    if (!values) return setError(problem);
    if (fee === undefined) {
      setError(null);
      return reload();
    }
    setIsSending(true);
    setError(null);
    try {
      const { data } = await deliveriesApi.request({
        requestKey: draft.requestKey,
        pickup: toStop(values.pickup),
        dropoff: toStop(values.dropoff),
        description: values.description,
        quantity: draft.quantity,
        deliveryType: draft.deliveryType,
        fee,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      clear();
      useLiveStore.getState().deliveriesChanged();
      router.replace(`/customer/delivery/${data.data.id}?pay=now`);
    } catch (sendError) {
      const { status, message } = toApiError(sendError);
      setError(message);
      if (status === 409) reload(); // the price may have changed
    } finally {
      setIsSending(false);
    }
  };

  const footer = (
    <View>
      <ErrorBanner message={error ?? quoteError} />
      <View style={styles.footer}>
        <View style={styles.fill}>
          <Text style={styles.label}>{quote ? formatDistance(quote.distanceKm) : "Price"}</Text>
          <Text style={styles.total}>{fee === undefined ? "—" : formatCurrency(fee)}</Text>
        </View>
        <Button label="Continue to Pay" onPress={send} isLoading={isSending} style={styles.button} />
      </View>
    </View>
  );

  return (
    <Screen hasTitleBar contentContainerStyle={styles.content} footer={footer}>
      <Reveal>
        <StopForm stop="pickup" />
      </Reveal>
      <Reveal index={1}>
        <StopForm stop="dropoff" />
      </Reveal>
      <Reveal index={2}>
        <ParcelForm />
      </Reveal>
      <Reveal index={3}>
        <SpeedChoice quote={quote} />
      </Reveal>
      <Text style={styles.note}>
        The distance is an estimate. You pay the price shown here, and nothing more.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 8, paddingBottom: 24 },
  fill: { flex: 1 },
  footer: { flexDirection: "row", alignItems: "center", gap: 12 },
  button: { flex: 1.4 },
  label: { fontFamily: fonts.medium, fontSize: fontSize.xs, color: colors.textSecondary },
  total: { fontFamily: fonts.extraBold, fontSize: fontSize.xl, color: colors.textPrimary },
  note: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    textAlign: "center",
  },
});
