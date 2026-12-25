import type { Ionicons } from "@expo/vector-icons";
import type { DocumentType } from "@/rider/types/rider";

export const DOCUMENTS: Record<DocumentType, { label: string; icon: keyof typeof Ionicons.glyphMap }> = {
  drivers_license: { label: "Driver's License", icon: "card-outline" },
  vehicle_registration: { label: "Vehicle Registration", icon: "car-outline" },
  national_id: { label: "National ID", icon: "id-card-outline" },
};
