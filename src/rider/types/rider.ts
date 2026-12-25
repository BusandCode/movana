export const VEHICLE_TYPES = ["bike", "motorcycle", "car", "van"] as const;
export type VehicleType = (typeof VEHICLE_TYPES)[number];

export interface Vehicle {
  type: VehicleType;
  plateNumber?: string;
  capacityKg?: number;
}

export interface RiderProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  photoUrl?: string;
  address?: string;
  vehicle: Vehicle;
  /** Approved to take deliveries. */
  isVerified: boolean;
  /** Which documents this rider's vehicle needs. */
  requiredDocuments: DocumentType[];
  isEmailVerified: boolean;
  isAvailable: boolean;
  successRate: number;
  totalDeliveriesCompleted: number;
}

export interface RiderEarningsSummary {
  today: number;
  thisWeek: number;
  thisMonth: number;
  lifetime: number;
  currency: string;
}

export type DocumentType = "drivers_license" | "vehicle_registration" | "national_id";

export interface RiderDocument {
  id: string;
  documentType: DocumentType;
  /** Missing when the photo can no longer be opened. */
  fileUrl: string | null;
  status: "pending" | "approved" | "rejected";
  /** Why it was rejected. */
  reviewNote: string | null;
  uploadedAt: string;
}

export interface RiderPerformance {
  completedDeliveries: number;
  failedDeliveries: number;
  averageDeliveryTimeMinutes: number;
  successRate: number;
  onTimeDeliveries: number;
  lateDeliveries: number;
  cancelledDeliveries: number;
  rejectedDeliveries: number;
}

export interface WeeklyDelivery {
  day: string;
  count: number;
}
