import { Alert, Linking, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useState } from "react";
import Constants from "expo-constants";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { colors } from "@/constants/colors";
import { config } from "@/constants/config";
import { fonts, fontSize } from "@/constants/typography";
import { Screen } from "@/components/ui/Screen";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { customerFaqs } from "@/customer/constants/faqs";
import { riderFaqs } from "@/rider/constants/faqs";
import { useAuthStore } from "@/store/authStore";

export default function HelpSupportScreen() {
  const isRider = useAuthStore((s) => s.rider !== null);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const faqs = isRider ? riderFaqs : customerFaqs;
  const filteredFaqs = faqs.filter(
    (faq) =>
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const toggleFaq = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpandedFaq(expandedFaq === id ? null : id);
  };

  const open = (url: string) => {
    Linking.openURL(url).catch(() => Alert.alert("Couldn't open that", "This phone has no app for it."));
  };

  const { email, phone, whatsapp } = config.support;
  const subject = encodeURIComponent(isRider ? "Movana Rider Support" : "Movana Support");
  const contacts = [
    { icon: "call-outline", label: "Call", value: phone, color: colors.primary, url: `tel:${phone}` },
    {
      icon: "mail-outline",
      label: "Email",
      value: email,
      color: colors.success,
      url: `mailto:${email}?subject=${subject}`,
    },
    {
      icon: "logo-whatsapp",
      label: "WhatsApp",
      value: whatsapp && "Chat with us",
      color: "#25D366",
      url: `https://wa.me/${whatsapp}`,
    },
  ] as const;
  const available = contacts.filter(({ value }) => value);

  const handleWriteMessage = () => {
    if (!message.trim()) {
      Alert.alert("Message Required", "Please describe your issue first.");
      return;
    }
    open(`mailto:${email}?subject=${subject}&body=${encodeURIComponent(message.trim())}`);
  };

  return (
    <Screen scroll={true} contentContainerStyle={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help & Support</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Contact Options */}
      {available.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Contact Us</Text>
          <View style={styles.contactGrid}>
            {available.map(({ icon, label, value, color, url }) => (
              <TouchableOpacity key={label} style={styles.contactItem} onPress={() => open(url)}>
                <View style={[styles.contactIcon, { backgroundColor: `${color}15` }]}>
                  <Ionicons name={icon} size={24} color={color} />
                </View>
                <Text style={styles.contactLabel}>{label}</Text>
                <Text style={styles.contactValue}>{value}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      {/* FAQ Section */}
      <View style={styles.faqHeader}>
        <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
        <Text style={styles.sectionSubtitle}>Find answers to common questions</Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={20} color={colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search questions..."
          placeholderTextColor={colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery("")}>
            <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* FAQ List */}
      <View style={styles.faqList}>
        {filteredFaqs.length === 0 ? (
          <View style={styles.noResults}>
            <Ionicons name="search-outline" size={48} color={colors.border} />
            <Text style={styles.noResultsTitle}>No results found</Text>
            <Text style={styles.noResultsMessage}>Try adjusting your search terms</Text>
          </View>
        ) : (
          filteredFaqs.map((faq) => (
            <Card key={faq.id} style={styles.faqCard}>
              <TouchableOpacity
                style={styles.faqQuestion}
                onPress={() => toggleFaq(faq.id)}
                activeOpacity={0.7}
              >
                <Text style={styles.faqQuestionText}>{faq.question}</Text>
                <Ionicons
                  name={expandedFaq === faq.id ? "chevron-up" : "chevron-down"}
                  size={20}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
              {expandedFaq === faq.id && (
                <View style={styles.faqAnswerContainer}>
                  <View style={styles.faqDivider} />
                  <Text style={styles.faqAnswerText}>{faq.answer}</Text>
                </View>
              )}
            </Card>
          ))
        )}
      </View>

      {/* Send Message */}
      {email !== "" && (
        <>
          <Text style={[styles.sectionTitle, { marginTop: 12 }]}>Send Us a Message</Text>
          <Text style={styles.sectionSubtitle}>
            This opens your email app with your message filled in
          </Text>
          <Card style={styles.messageCard}>
            <Field
              label="Your message"
              style={styles.messageInput}
              placeholder="Describe your issue..."
              value={message}
              onChangeText={setMessage}
              multiline
              numberOfLines={4}
            />
            <Button label="Write Email" onPress={handleWriteMessage} style={styles.sendButton} />
          </Card>
        </>
      )}

      {/* Emergency */}
      <View style={styles.emergencyContainer}>
        <Text style={styles.emergencyTitle}>⚠️ Emergency</Text>
        <Text style={styles.emergencyText}>
          If you&apos;re in immediate danger or need urgent assistance, please contact emergency
          services.
        </Text>
        <TouchableOpacity style={styles.emergencyButton} onPress={() => Linking.openURL("tel:112")}>
          <Ionicons name="alert-circle" size={20} color="#FFFFFF" />
          <Text style={styles.emergencyButtonText}>Call 112</Text>
        </TouchableOpacity>
      </View>

      {/* Version */}
      <Text style={styles.version}>Movana v{Constants.expoConfig?.version}</Text>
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

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
    paddingTop: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xl,
    color: colors.textPrimary,
  },

  // Section
  sectionTitle: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize.lg,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: 16,
  },

  // Contact Grid
  contactGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  contactItem: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  contactIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  contactLabel: {
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  contactValue: {
    fontFamily: fonts.semiBold,
    fontSize: 10,
    color: colors.textPrimary,
    textAlign: "center",
  },

  // Search
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    color: colors.textPrimary,
    padding: 0,
  },

  // FAQ
  faqHeader: {
    marginBottom: 12,
  },
  faqList: {
    gap: 8,
    marginBottom: 24,
  },
  faqCard: {
    padding: 12,
  },
  faqQuestion: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  faqQuestionText: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    color: colors.textPrimary,
    flex: 1,
    marginRight: 12,
  },
  faqDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 10,
  },
  faqAnswerContainer: {
    marginTop: 2,
  },
  faqAnswerText: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 22,
  },

  // No Results
  noResults: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
    gap: 8,
  },
  noResultsTitle: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize.base,
    color: colors.textPrimary,
  },
  noResultsMessage: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },

  // Message
  messageCard: {
    marginBottom: 24,
    gap: 12,
  },
  messageInput: { minHeight: 110, textAlignVertical: "top" },
  sendButton: {
    marginTop: 4,
  },

  // Emergency
  emergencyContainer: {
    backgroundColor: `${colors.error}10`,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: `${colors.error}30`,
    marginBottom: 20,
  },
  emergencyTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    color: colors.error,
    marginBottom: 4,
  },
  emergencyText: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: 12,
    lineHeight: 20,
  },
  emergencyButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.error,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 20,
    alignSelf: "flex-start",
  },
  emergencyButtonText: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize.sm,
    color: "#FFFFFF",
  },

  // Version
  version: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 4,
  },
});
