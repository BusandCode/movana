import { apiClient } from "@/api/client";
import type { ApiResponse, PaginatedResponse } from "@/api/types/common.types";
import type { ContactPoint, Coordinates } from "@/types/delivery";
import type { Delivery, DeliveryType } from "@/customer/types/delivery";

export interface Quote {
  distanceKm: number;
  fees: Record<DeliveryType, number>;
}

export interface DeliveryRequest {
  /** One per request, so a repeated tap or a retry can't make two deliveries. */
  requestKey: string;
  pickup: ContactPoint;
  dropoff: ContactPoint;
  description: string;
  quantity: number;
  deliveryType: DeliveryType;
  /** The price shown to the customer. The server refuses if it isn't the real one. */
  fee: number;
}

export interface DeliveryFilter {
  state?: "active" | "past";
  outcome?: "delivered" | "cancelled";
  /** Part of a tracking number, a name or an address. */
  search?: string;
}

const PATH = "/customers/me/deliveries";
const toStop = ({ coordinates, ...rest }: ContactPoint) => ({ ...rest, ...coordinates });

export const deliveriesApi = {
  getPage: (page: number, { search, ...filter }: DeliveryFilter, pageSize = 20) =>
    apiClient.get<PaginatedResponse<Delivery>>(PATH, {
      params: { page, pageSize, ...filter, search: search || undefined },
    }),

  getById: (id: string) => apiClient.get<ApiResponse<Delivery>>(`/deliveries/${id}`),

  /** The six digits the receiver reads out to the rider. */
  getCode: (id: string) => apiClient.get<ApiResponse<{ code: string }>>(`/deliveries/${id}/code`),

  getQuote: (pickup: Coordinates, dropoff: Coordinates) =>
    apiClient.post<ApiResponse<Quote>>(`${PATH}/quote`, { pickup, dropoff }),

  request: ({ pickup, dropoff, ...rest }: DeliveryRequest) =>
    apiClient.post<ApiResponse<Delivery>>(PATH, {
      ...rest,
      pickup: toStop(pickup),
      dropoff: toStop(dropoff),
    }),

  /** The address of Paystack's payment page for this delivery. */
  pay: (id: string) => apiClient.post<ApiResponse<{ url: string }>>(`${PATH}/${id}/pay`),

  /** Has the server ask Paystack whether it is paid. */
  checkPayment: (id: string) => apiClient.post<ApiResponse<Delivery>>(`${PATH}/${id}/payment/check`),

  cancel: (id: string) => apiClient.post<ApiResponse<Delivery>>(`${PATH}/${id}/cancel`),
};
