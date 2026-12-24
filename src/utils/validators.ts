import { z } from "zod";
import type { Place } from "@/types/delivery";

const password = z
  .string()
  .min(6, "Password must be at least 6 characters.")
  .max(72, "Password must be 72 characters or fewer.");
const code = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "Enter the 6-digit code.");
const PHONE = /^0\d{10}$/;
const phone = z.string().regex(PHONE, "Enter an 11-digit phone number, such as 08012345678.");
const name = z.string().trim().min(2, "Enter your full name.").max(80);
const phoneOrEmail = z.string().trim().min(3, "Enter your phone number or email.");

export const loginSchema = z.object({ phoneOrEmail, password });

export const registerSchema = z.object({
  name,
  email: z.string().trim().email("Enter a valid email address."),
  phone,
  password,
});

export const requestResetSchema = z.object({ phoneOrEmail });
export const resetPasswordSchema = z.object({ phoneOrEmail, code, newPassword: password });
export const codeSchema = z.object({ code });
export const nameSchema = z.object({ name });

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

/** The checked values, or the first problem in words. */
export function check<T extends z.ZodTypeAny>(
  schema: T,
  values: z.input<T>,
): { values: z.output<T>; problem: null } | { values: null; problem: string } {
  const result = schema.safeParse(values);
  return result.success
    ? { values: result.data, problem: null }
    : { values: null, problem: result.error.issues[0].message };
}
