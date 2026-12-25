import { z } from "zod";
import type { Place } from "@/types/delivery";
import { nameField, PHONE } from "@/utils/validators";

export const nameSchema = z.object({ name: nameField });

const stop = (who: string, place: string) =>
  z.object({
    place: z.custom<Place | null>().refine((value): value is Place => !!value, `Choose the ${place}.`),
    name: z.string().trim().min(2, `Enter the name of the person at the ${place}.`).max(80),
    phone: z.string().regex(PHONE, `Enter ${who} 11-digit phone number.`),
  });

export const requestSchema = z.object({
  pickup: stop("the sender's", "pickup"),
  dropoff: stop("the receiver's", "drop-off"),
  description: z.string().trim().min(2, "Say what you're sending.").max(200),
});
