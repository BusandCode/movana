import { apiClient } from "@/api/client";
import type { ApiResponse } from "@/api/types/common.types";
import type { Bank, BankAccount, BankInfo, Payout, Wallet } from "@/rider/types/wallet";

export const payoutsApi = {
  getBanks: () => apiClient.get<ApiResponse<Bank[]>>("/riders/banks"),

  getBankInfo: () => apiClient.get<ApiResponse<BankInfo>>("/riders/me/bank-info"),

  /** Asks the bank whose account it is. Saves nothing. */
  checkAccount: (account: BankAccount) =>
    apiClient.post<ApiResponse<{ bankName: string; accountName: string }>>(
      "/riders/me/bank-info/check",
      account,
    ),

  saveAccount: (account: BankAccount) =>
    apiClient.patch<ApiResponse<BankInfo>>("/riders/me/bank-info", account),

  getWallet: () => apiClient.get<ApiResponse<Wallet>>("/riders/me/wallet"),

  /** One `requestKey` for each withdrawal, so sending it twice can't pay twice. */
  withdraw: (payload: { amount: number; requestKey: string }) =>
    apiClient.post<ApiResponse<Payout>>("/riders/me/payouts", payload),
};
