import { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View, Alert, Image, TouchableOpacity, ActivityIndicator } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/constants/colors";
import { DOCUMENTS } from "@/rider/constants/documents";
import { fonts, fontSize } from "@/constants/typography";
import { Screen } from "@/components/ui/Screen";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ridersApi } from "@/rider/api/endpoints/riders.api";
import { errorMessage } from "@/api/errors";
import { LoadProblem } from "@/components/ui/Notice";
import { useAuthStore } from "@/store/authStore";
import type { DocumentType, RiderDocument } from "@/rider/types/rider";

const STATUS: Record<RiderDocument["status"] | "missing", { label: string; color: string }> = {
  approved: { label: "Approved", color: colors.success },
  rejected: { label: "Upload again", color: colors.error },
  pending: { label: "Waiting for review", color: colors.warning },
  missing: { label: "Missing", color: colors.textSecondary },
};

export default function DocumentsUploadScreen() {
  const requiredDocuments = useAuthStore((s) => s.rider?.requiredDocuments);
  const setRider = useAuthStore((s) => s.setRider);
  const [saved, setSaved] = useState<RiderDocument[]>([]);
  const [busyType, setBusyType] = useState<DocumentType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const [documents, rider] = await Promise.all([ridersApi.getDocuments(), ridersApi.getProfile()]);
      setSaved(documents);
      setRider(rider);
      setIsLoading(false);
    } catch (error) {
      setLoadError(errorMessage(error));
    }
  }, [setRider]);

  useEffect(() => {
    load();
  }, [load]);

  const change = async (type: DocumentType, work: () => Promise<RiderDocument | null>) => {
    setBusyType(type);
    try {
      const document = await work();
      setSaved((current) => [
        ...current.filter((d) => d.documentType !== type),
        ...(document ? [document] : []),
      ]);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      Alert.alert("Couldn't save", errorMessage(error));
    } finally {
      setBusyType(null);
    }
  };

  const pickDocument = async (type: DocumentType) => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
    });
    if (!result.canceled) {
      change(type, () => ridersApi.uploadDocument(type, result.assets[0].uri));
    }
  };

  const removeDocument = (type: DocumentType) => {
    Alert.alert("Remove Document", "Are you sure you want to remove this document?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () =>
          change(type, async () => {
            await ridersApi.removeDocument(type);
            return null;
          }),
      },
    ]);
  };

  const documents = (requiredDocuments ?? []).map((type) => {
    const document = saved.find((d) => d.documentType === type);
    return {
      type,
      ...DOCUMENTS[type],
      fileUrl: document?.fileUrl,
      status: document?.status ?? "missing",
      reviewNote: document?.status === "rejected" ? document.reviewNote : null,
    } as const;
  });
  const uploaded = documents.filter((d) => d.status === "pending" || d.status === "approved").length;
  const allApproved = documents.every((d) => d.status === "approved");

  if (loadError) return <LoadProblem message={loadError} onRetry={load} />;

  if (isLoading) {
    return (
      <Screen hasTitleBar>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen hasTitleBar contentContainerStyle={styles.container}>
      <Text style={styles.title}>Documents</Text>
      <Text style={styles.subtitle}>
        Upload a clear photo of each document. We check them before you can go online.
      </Text>

      <Card style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryText}>
            {uploaded} of {documents.length} uploaded
          </Text>
          {allApproved && (
            <View style={styles.verifiedBadge}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          )}
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${(uploaded / documents.length) * 100}%` }]} />
        </View>
      </Card>

      {documents.map((doc) => (
        <Card key={doc.type} style={styles.docCard}>
          <View style={styles.docHeader}>
            <View style={styles.docIconContainer}>
              <Ionicons name={doc.icon} size={22} color={colors.primary} />
            </View>
            <View style={styles.docInfo}>
              <Text style={styles.docLabel}>{doc.label}</Text>
              <Badge label={STATUS[doc.status].label} color={STATUS[doc.status].color} />
            </View>
          </View>

          {doc.reviewNote && <Text style={styles.reason}>{doc.reviewNote}</Text>}

          {doc.fileUrl && (
            <View>
              <Image source={{ uri: doc.fileUrl }} style={styles.preview} />
              {doc.status !== "approved" && (
                <TouchableOpacity
                  onPress={() => removeDocument(doc.type)}
                  disabled={busyType !== null}
                  style={styles.removeBadge}
                  hitSlop={12}
                  accessibilityLabel={`Remove ${doc.label}`}
                >
                  <Ionicons name="close" size={14} color="#FFFFFF" />
                </TouchableOpacity>
              )}
            </View>
          )}

          <Button
            label={doc.status === "missing" ? "Upload" : "Replace"}
            variant={doc.status === "missing" ? "primary" : "outline"}
            onPress={() => pickDocument(doc.type)}
            isLoading={busyType === doc.type}
            style={{ marginTop: 12 }}
            disabled={doc.status === "approved" || busyType !== null}
          />

          {doc.status === "approved" && (
            <View style={styles.approvedBadge}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.approvedText}>Verified</Text>
            </View>
          )}
        </Card>
      ))}

      {allApproved && (
        <View style={styles.completeContainer}>
          <Ionicons name="checkmark-circle" size={48} color={colors.success} />
          <Text style={styles.completeText}>You&apos;re approved</Text>
          <Text style={styles.completeSubtext}>You can go online and take deliveries.</Text>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
    flexGrow: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xl,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: 20,
    lineHeight: 20,
  },
  summaryCard: {
    padding: 14,
    marginBottom: 16,
    gap: 8,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryText: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    color: colors.textPrimary,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: `${colors.success}15`,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
  },
  verifiedText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    color: colors.success,
  },
  progressBar: {
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: 4,
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  docCard: {
    marginBottom: 12,
  },
  docHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  docIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: `${colors.primary}10`,
    alignItems: "center",
    justifyContent: "center",
  },
  docInfo: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  docLabel: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    color: colors.textPrimary,
  },
  reason: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    lineHeight: 20,
    color: colors.error,
    marginTop: 10,
  },
  preview: {
    width: "100%",
    height: 140,
    borderRadius: 10,
    marginTop: 12,
  },
  removeBadge: {
    position: "absolute",
    top: 20,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 16,
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  approvedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 8,
    justifyContent: "center",
  },
  approvedText: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    color: colors.success,
  },
  completeContainer: {
    alignItems: "center",
    paddingVertical: 32,
    gap: 8,
  },
  completeText: {
    fontFamily: fonts.bold,
    fontSize: fontSize.lg,
    color: colors.success,
  },
  completeSubtext: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: "center",
  },
});
