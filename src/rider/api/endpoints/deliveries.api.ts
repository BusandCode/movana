import { apiClient } from "@/api/client";
import { formHeaders, photoForm } from "@/rider/api/photo-form";
import type { ApiResponse, PaginatedResponse } from "@/api/types/common.types";
import type {
  DeliveryRequestOffer,
  HistoryFilter,
  ProofOfDeliveryPayload,
} from "@/rider/api/types/delivery.types";
import type { DeliveryStatusType } from "@/constants/deliveryStatus";
import type { Delivery } from "@/rider/types/delivery";

export const deliveriesApi = {
  getAvailableOffers: () => apiClient.get<ApiResponse<DeliveryRequestOffer[]>>("/deliveries/offers"),

  getActive: () => apiClient.get<ApiResponse<Delivery[]>>("/deliveries/active"),

  getHistory: (page: number, { search, outcome }: HistoryFilter = {}, pageSize = 20) =>
    apiClient.get<PaginatedResponse<Delivery>>("/deliveries/history", {
      params: { page, pageSize, outcome, search: search || undefined },
    }),

  getById: (deliveryId: string) => apiClient.get<ApiResponse<Delivery>>(`/deliveries/${deliveryId}`),

  accept: (deliveryId: string) =>
    apiClient.post<ApiResponse<Delivery>>(`/deliveries/${deliveryId}/accept`),

  reject: (deliveryId: string) =>
    apiClient.post<ApiResponse<null>>(`/deliveries/${deliveryId}/reject`, {}),

  updateStatus: (deliveryId: string, status: DeliveryStatusType) =>
    apiClient.patch<ApiResponse<Delivery>>(`/deliveries/${deliveryId}/status`, { status }),

  /** Checks the customer's code, saves the photo and completes the delivery, all in one step. */
  complete: ({ deliveryId, otpCode, photoUri, recipientName, coordinates }: ProofOfDeliveryPayload) =>
    apiClient.post<ApiResponse<Delivery>>(
      `/deliveries/${deliveryId}/proof-of-delivery`,
      photoForm("photo", photoUri, {
        otpCode,
        ...(recipientName ? { recipientName } : {}),
        ...(coordinates
          ? { latitude: String(coordinates.latitude), longitude: String(coordinates.longitude) }
          : {}),
      }),
      formHeaders,
    ),
};
