import { colors } from "@/constants/colors";
import type { Delivery } from "@/types/delivery";

interface Progress {
  title: string;
  text: string;
  color: string;
  icon: "checkmark-circle" | "close-circle";
}

/** What is happening with a delivery, in words for the person who sent it. */
export function describeProgress({ status, cancelledBy, pickup, dropoff }: Delivery): Progress {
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
      return cancelledBy === "rider"
        ? stopped("The rider cancelled", "Sorry about that. You can ask for another rider.")
        : stopped("Cancelled", "You cancelled this delivery.");
    case "FAILED":
      return stopped("Not delivered", "The rider couldn't deliver it. Contact us under Help & Support.");
    case "RETURNED":
      return stopped("Returned", "The parcel is going back to where it came from.");
  }
}
