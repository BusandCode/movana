import { apiClient } from "@/api/client";
import { formHeaders, photoForm } from "@/rider/api/photo-form";
import type { ApiResponse } from "@/api/types/common.types";
import { photoAddress } from "@/constants/config";
import type {
  DocumentType,
  RiderDocument,
  RiderEarningsSummary,
  RiderPerformance,
  RiderProfile,
  VehicleType,
  WeeklyDelivery,
} from "@/rider/types/rider";

/** A rider as the server sends it. */
export interface RawRider {
  id: string;
  name: string;
  photoUrl: string | null;
  address: string | null;
  vehicleType: string;
  plateNumber: string | null;
  vehicleCapacityKg: number | null;
  isVerified: boolean;
  requiredDocuments: DocumentType[];
  isAvailable: boolean;
  successRate: number;
  totalDeliveriesCompleted: number;
  user: { email: string; phone: string; isEmailVerified: boolean };
}

export function toRiderProfile(raw: RawRider): RiderProfile {
  return {
    id: raw.id,
    name: raw.name,
    email: raw.user.email,
    phone: raw.user.phone,
    photoUrl: photoAddress(raw.photoUrl),
    address: raw.address ?? undefined,
    vehicle: {
      type: raw.vehicleType.toLowerCase() as VehicleType,
      plateNumber: raw.plateNumber ?? undefined,
      capacityKg: raw.vehicleCapacityKg ?? undefined,
    },
    isVerified: raw.isVerified,
    requiredDocuments: raw.requiredDocuments,
    isEmailVerified: raw.user.isEmailVerified,
    isAvailable: raw.isAvailable,
    successRate: raw.successRate,
    totalDeliveriesCompleted: raw.totalDeliveriesCompleted,
  };
}

type Reply<T> = Promise<{ data: ApiResponse<T> }>;

async function asProfile(reply: Reply<RawRider>): Promise<RiderProfile> {
  return toRiderProfile((await reply).data.data);
}

const withPhotoAddress = (document: RiderDocument): RiderDocument => ({
  ...document,
  fileUrl: photoAddress(document.fileUrl) ?? null,
});

export const ridersApi = {
  getProfile: () => asProfile(apiClient.get("/riders/me")),

  updateAvailability: (isAvailable: boolean) =>
    asProfile(apiClient.patch("/riders/me/availability", { isAvailable })),

  updateVehicle: (payload: { vehicleType: VehicleType; plateNumber: string; capacityKg: number }) =>
    asProfile(apiClient.patch("/riders/me/vehicle", payload)),

  updatePhoto: (uri: string) =>
    asProfile(apiClient.post("/riders/me/photo", photoForm("file", uri), formHeaders)),

  removePhoto: () => asProfile(apiClient.delete("/riders/me/photo")),

  getDocuments: async (): Promise<RiderDocument[]> => {
    const { data } = await apiClient.get<ApiResponse<RiderDocument[]>>("/riders/me/documents");
    return data.data.map(withPhotoAddress);
  },

  uploadDocument: async (documentType: DocumentType, uri: string): Promise<RiderDocument> => {
    const { data } = await apiClient.post<ApiResponse<RiderDocument>>(
      "/riders/me/documents",
      photoForm("file", uri, { documentType }),
      formHeaders,
    );
    return withPhotoAddress(data.data);
  },

  removeDocument: (documentType: DocumentType) =>
    apiClient.delete(`/riders/me/documents/${documentType}`),

  getEarnings: () => apiClient.get<ApiResponse<RiderEarningsSummary>>("/riders/me/earnings"),

  getPerformance: () => apiClient.get<ApiResponse<RiderPerformance>>("/riders/me/performance"),

  getWeeklyDeliveries: () =>
    apiClient.get<ApiResponse<WeeklyDelivery[]>>("/riders/me/deliveries/weekly"),
};
