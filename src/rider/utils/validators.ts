import { z } from "zod";
import { formatCurrency } from "@/utils/formatters";

export const goalSchema = z.object({
  goal: z
    .string()
    .regex(/^\d+$/, "Enter an amount in naira.")
    .transform(Number)
    .pipe(
      z
        .number()
        .min(500, "Set a goal of at least ₦500.")
        .max(1_000_000, "Set a goal of ₦1,000,000 or less."),
    ),
});

export const bankAccountSchema = z.object({
  bankCode: z.string().min(1, "Choose your bank."),
  accountNumber: z.string().regex(/^\d{10}$/, "An account number has 10 digits."),
});

export const withdrawSchema = ({ balance, minimum }: { balance: number; minimum: number }) =>
  z.object({
    amount: z
      .string()
      .regex(/^\d+$/, "Enter an amount in naira.")
      .transform(Number)
      .pipe(
        z
          .number()
          .min(minimum, `You can withdraw ${formatCurrency(minimum)} or more.`)
          .max(balance, "That's more than you have."),
      ),
  });
