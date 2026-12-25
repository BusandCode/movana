import { colors } from "@/constants/colors";
import type { Delivery } from "@/customer/types/delivery";

interface Progress {
  title: string;
  text: string;
  color: string;
  icon: "checkmark-circle" | "close-circle";
}

function whyCancelled({ cancelledBy, payment }: Delivery): [title: string, text: string] {
  const refund =
    payment?.refund === "sent"
      ? " Your money has been sent back."
      : payment?.refund === "on_the_way"
        ? " Your money is on its way back to you."
        : "";
  switch (cancelledBy) {
    case "rider":
      return ["The rider cancelled", `Sorry about that. You can ask for another rider.${refund}`];
    case "no_rider":
      return ["No rider was free", `Sorry about that. You can try again now.${refund}`];
    case "unpaid":
      return ["Request closed", "It wasn't paid for in time. You can ask again."];
    default:
      return ["Cancelled", `You cancelled this delivery.${refund}`];
  }
}

/** What is happening with a delivery, in words for the person who sent it. */
export function describeProgress(delivery: Delivery): Progress {
  const { status, payment, pickup, dropoff } = delivery;
  const going = (title: string, text: string): Progress => ({
    title,
    text,
    color: colors.primary,
    icon: "checkmark-circle",
  });
  const stopped = (title: string, text: string): Progress => ({
    title,
    text,
    color: colors.error,
    icon: "close-circle",
  });

  switch (status) {
    case "CREATED":
      return {
        ...going("Waiting for payment", "We start looking for a rider as soon as it's paid."),
        color: colors.warning,
      };
    case "PENDING":
      return {
        ...going("Finding you a rider", "We'll tell you as soon as someone accepts."),
        color: colors.warning,
      };
    case "RIDER_ASSIGNED":
    case "ACCEPTED":
      return going("Your rider is coming", `They are on the way to ${pickup.name}.`);
    case "PICKED_UP":
      return going("Your parcel is with the rider", "They are about to set off.");
    case "IN_TRANSIT":
      return going("On the way", `Your parcel is going to ${dropoff.name}.`);
    case "OUT_FOR_DELIVERY":
      return going("Almost there", `Make sure ${dropoff.name} has the delivery code ready.`);
    case "DELIVERED":
      return { ...going("Delivered", `${dropoff.name}'s parcel arrived.`), color: colors.success };
    case "RESCHEDULED":
      return going("Rescheduled", "The rider will try again.");
    case "CANCELLED":
      return stopped(...whyCancelled(delivery));
    case "FAILED":
      return stopped(
        "Not delivered",
        payment?.refund
          ? "The rider couldn't deliver it. We're giving your money back."
          : "The rider couldn't deliver it. We'll look into it. You can also reach us under Help & Support.",
      );
    case "RETURNED":
      return stopped("Returned", "The parcel is going back to where it came from.");
  }
}
