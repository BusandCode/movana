import type { DeliveryStatusType } from "@/constants/deliveryStatus";
import type { ContactPoint } from "@/types/delivery";

export interface PackageInfo {
  description: string;
  quantity: number;
  weightKg?: number;
  dimensions?: string;
  valueNaira?: number;
}

export interface Delivery {
  id: string;
  trackingId: string; // e.g. LD-2026-000128
  status: DeliveryStatusType;
  pickup: ContactPoint;
  dropoff: ContactPoint;
  package: PackageInfo;
  deliveryType: "STANDARD" | "EXPRESS";
  priority: "LOW" | "NORMAL" | "HIGH";
  fee: number;
  riderEarnings: number;
  distanceKm: number;
  etaWindow?: { start: string; end: string };
  createdAt: string;
  updatedAt: string;
}
