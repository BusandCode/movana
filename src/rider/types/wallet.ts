export interface Bank {
  name: string;
  code: string;
}

export interface BankAccount {
  bankCode: string;
  accountNumber: string;
}

export interface BankInfo extends BankAccount {
  bankName: string;
  accountName: string;
  /** False until the bank itself has confirmed the account. */
  isVerified: boolean;
}

export interface Payout {
  id: string;
  amount: number;
  status: "PROCESSING" | "PAID" | "FAILED";
  bankName: string;
  /** The last four digits. */
  accountEnding: string;
  createdAt: string;
  paidAt: string | null;
}

export interface Wallet {
  /** What can be withdrawn now, in naira. */
  balance: number;
  minimum: number;
  /** The server is using Paystack's test money. */
  isTest: boolean;
  payouts: Payout[];
}
