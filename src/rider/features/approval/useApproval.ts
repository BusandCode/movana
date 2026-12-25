import { useCallback, useEffect, useState } from "react";
import { ridersApi } from "@/rider/api/endpoints/riders.api";
import { errorMessage } from "@/api/errors";
import { DOCUMENTS } from "@/rider/constants/documents";
import type { RiderDocument, RiderProfile } from "@/rider/types/rider";

export interface ApprovalStep {
  title: string;
  text: string;
  /** False while there is nothing for the rider to do but wait. */
  needsRider: boolean;
}

function nextStep(rider: RiderProfile, documents: RiderDocument[]): ApprovalStep {
  const required = rider.requiredDocuments.map((type) => ({
    label: DOCUMENTS[type].label,
    document: documents.find((d) => d.documentType === type),
  }));
  const rejected = required.find(({ document }) => document?.status === "rejected");
  if (rejected) {
    return {
      title: `Your ${rejected.label} wasn't accepted`,
      text: rejected.document?.reviewNote ?? "Upload a new photo of it.",
      needsRider: true,
    };
  }
  const missing = required.filter(({ document }) => !document);
  if (missing.length > 0) {
    return {
      title: "Upload your documents",
      text: `We still need: ${missing.map(({ label }) => label).join(", ")}. You can go online once they're approved.`,
      needsRider: true,
    };
  }
  return {
    title: "We're checking your documents",
    text: "We'll tell you as soon as you can go online.",
    needsRider: false,
  };
}

/** What stands between a rider and going online. Null once approved, and until it has loaded. */
export function useApproval(rider: RiderProfile | null): ApprovalStep | null {
  const [documents, setDocuments] = useState<RiderDocument[] | null>(null);
  const isWaiting = rider !== null && !rider.isVerified;

  const load = useCallback(async () => {
    try {
      setDocuments(await ridersApi.getDocuments());
    } catch (error) {
      console.warn(errorMessage(error)); // the home screen already shows its own problem
    }
  }, []);

  // The profile is a new object each time it is loaded, so this follows every refresh.
  useEffect(() => {
    if (isWaiting) load();
  }, [isWaiting, rider, load]);

  return isWaiting && documents ? nextStep(rider, documents) : null;
}
