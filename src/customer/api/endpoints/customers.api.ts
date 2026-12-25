import { apiClient } from "@/api/client";
import type { ApiResponse } from "@/api/types/common.types";
import type { CustomerProfile } from "@/customer/types/customer";

/** A customer as the server sends it. */
export interface RawCustomer {
  id: string;
  name: string;
  user: { email: string; phone: string; isEmailVerified: boolean };
}

export const toCustomerProfile = ({ id, name, user }: RawCustomer): CustomerProfile => ({
  id,
  name,
  ...user,
});

export const customersApi = {
  getProfile: async (): Promise<CustomerProfile> => {
    const { data } = await apiClient.get<ApiResponse<RawCustomer>>("/customers/me");
    return toCustomerProfile(data.data);
  },

  updateName: async (name: string): Promise<CustomerProfile> => {
    const { data } = await apiClient.patch<ApiResponse<RawCustomer>>("/customers/me", { name });
    return toCustomerProfile(data.data);
  },
};
