import { usePathname } from "expo-router";
import { GoalSheet } from "@/rider/components/overlays/GoalSheet";
import { NewOfferSheet } from "@/rider/components/overlays/NewOfferSheet";
import { WithdrawSheet } from "@/rider/components/overlays/WithdrawSheet";
import { useDeliveryStore } from "@/rider/store/deliveryStore";
import { useEarningsSettings } from "@/rider/store/earningsSettingsStore";
import { useWalletStore } from "@/rider/store/walletStore";

// A rider handing over a parcel or reading a map shouldn't be covered up. The offer waits.
const QUIET_SCREENS = ["/rider/delivery/proof-of-delivery", "/rider/delivery/navigate"];

/** Panels that can slide up over any screen, one at a time. */
export function RiderOverlays() {
  const pathname = usePathname();
  const isEditingGoal = useEarningsSettings((s) => s.isEditingGoal);
  const wallet = useWalletStore((s) => (s.isWithdrawing ? s.wallet : null));
  const offer = useDeliveryStore(({ arrivingIds, availableOffers }) =>
    availableOffers.find(({ id }) => arrivingIds.includes(id)),
  );

  if (isEditingGoal) return <GoalSheet />;
  if (wallet) return <WithdrawSheet wallet={wallet} />;
  if (offer && !QUIET_SCREENS.includes(pathname)) return <NewOfferSheet key={offer.id} offer={offer} />;
  return null;
}
