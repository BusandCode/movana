import { z } from "zod";
import { VEHICLE_TYPES } from "@/rider/types/rider";

const password = z
  .string()
  .min(6, "Password must be at least 6 characters.")
  .max(72, "Password must be 72 characters or fewer.");
const code = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "Enter the 6-digit code.");
export const PHONE = /^0\d{10}$/;
const phone = z.string().regex(PHONE, "Enter an 11-digit phone number, such as 08012345678.");
export const nameField = z.string().trim().min(2, "Enter your full name.").max(80);
const phoneOrEmail = z.string().trim().min(3, "Enter your phone number or email.");

export const loginSchema = z.object({ phoneOrEmail, password });

export const registerSchema = z.object({
  name: nameField,
  email: z.string().trim().email("Enter a valid email address."),
  phone,
  password,
});

export const riderRegisterSchema = registerSchema.extend({ vehicleType: z.enum(VEHICLE_TYPES) });

export const requestResetSchema = z.object({ phoneOrEmail });
export const resetPasswordSchema = z.object({ phoneOrEmail, code, newPassword: password });
export const codeSchema = z.object({ code });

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
