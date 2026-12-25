import {
  StyleSheet,
  Text,
  View,
  SectionList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from "react-native";

import { useMemo } from "react";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { format, isToday, isYesterday } from "date-fns";

import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";

import { notificationsApi, type NotificationItem } from "@/api/endpoints/notifications.api";
import { errorMessage } from "@/api/errors";
import { PressableScale } from "@/components/motion/PressableScale";
import { Reveal } from "@/components/motion/Reveal";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorBanner } from "@/components/ui/Notice";
import { Screen } from "@/components/ui/Screen";
import { SkeletonCards } from "@/components/ui/Skeleton";
import { usePages } from "@/hooks/usePages";
import { useAuthStore } from "@/store/authStore";
import { useNotificationStore } from "@/store/notificationStore";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

interface NotificationSection {
  title: string;
  data: NotificationItem[];
}

/* -------------------------------------------------------------------------- */
/*                         NOTIFICATION HELPERS                               */
/* -------------------------------------------------------------------------- */

const getNotificationIcon = (type: string) => {
  switch (type) {
    case "delivery_offer":
      return { name: "cube-outline" as const, color: colors.primary };
    case "delivery_update":
      return { name: "sync-outline" as const, color: colors.primary };
    case "earning":
      return { name: "checkmark-circle-outline" as const, color: colors.primary };
    case "system":
      return { name: "megaphone-outline" as const, color: colors.primary };
    default:
      return { name: "notifications-outline" as const, color: colors.primary };
  }
};

const formatClockTime = (dateString: string) => {
  try {
    return format(new Date(dateString), "h:mm a");
  } catch {
    return "";
  }
};

const getSectionLabel = (dateString: string) => {
  const date = new Date(dateString);

  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";

  return format(date, "MMM d");
};

const groupNotifications = (notifications: NotificationItem[]): NotificationSection[] => {
  const order: string[] = [];
  const map = new Map<string, NotificationItem[]>();

  notifications.forEach((notification) => {
    const label = getSectionLabel(notification.createdAt);

    if (!map.has(label)) {
      map.set(label, []);
      order.push(label);
    }

    map.get(label)!.push(notification);
  });

  return order.map((label) => ({
    title: label,
    data: map.get(label)!,
  }));
};

/* -------------------------------------------------------------------------- */
/*                              NOTIFICATION ROW                              */
/* -------------------------------------------------------------------------- */

function NotificationRow({ item, onPress }: { item: NotificationItem; onPress: () => void }) {
  const { name: iconName, color: iconColor } = getNotificationIcon(item.type);

  return (
    <PressableScale
      style={[styles.notificationItem, !item.isRead && styles.notificationUnread]}
      onPress={onPress}
    >
      <View style={[styles.iconContainer, { backgroundColor: `${iconColor}12` }]}>
        <Ionicons name={iconName} size={18} color={iconColor} />
      </View>

      <View style={styles.contentContainer}>
        <Text
          style={[styles.notificationTitle, !item.isRead && styles.notificationTitleUnread]}
          numberOfLines={1}
        >
          {item.title}
        </Text>

        <Text style={styles.body} numberOfLines={2}>
          {item.body}
        </Text>
      </View>

      <View style={styles.metaContainer}>
        <Text style={styles.timestamp}>{formatClockTime(item.createdAt)}</Text>

        {!item.isRead && <View style={styles.unreadDot} />}
      </View>
    </PressableScale>
  );
}

/* -------------------------------------------------------------------------- */
/*                              SECTION HEADER                                */
/* -------------------------------------------------------------------------- */

function SectionHeader({ section }: { section: NotificationSection }) {
  const unreadCount = section.data.filter((n) => !n.isRead).length;

  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>
        {section.title}
        {unreadCount > 0 && <Text style={styles.sectionUnreadCount}> ({unreadCount} unread)</Text>}
      </Text>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/*                           EMPTY NOTIFICATIONS                              */
/* -------------------------------------------------------------------------- */

function NoNotifications() {
  return (
    <View style={styles.emptyContainer}>
      <EmptyState
        icon="notifications-outline"
        title="No notifications yet"
        message="Updates about your deliveries and account will appear here."
      />
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/*                               MAIN SCREEN                                  */
/* -------------------------------------------------------------------------- */

const loadPage = async (page: number) => {
  const reply = await notificationsApi.getPage(page);
  useNotificationStore.getState().setUnread(reply.data.unread);
  return reply;
};

export default function NotificationsScreen() {
  const side = useAuthStore((state) => (state.rider ? "rider" : "customer"));
  const { items, setItems, error, isLoading, refresh, loadMore } = usePages(loadPage);
  const { unread, setUnread } = useNotificationStore();
  const sections = useMemo(() => groupNotifications(items), [items]);

  const attempt = async (request: () => Promise<unknown>, onDone: () => void) => {
    try {
      await request();
      onDone();
    } catch (requestError) {
      Alert.alert("Couldn't update", errorMessage(requestError));
    }
  };

  const markRead = (item: NotificationItem) =>
    attempt(
      () => notificationsApi.markAsRead(item.id),
      () => {
        setItems((current) => current.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)));
        setUnread(Math.max(0, unread - 1));
      },
    );

  const handleOpen = (item: NotificationItem) => {
    if (!item.isRead) markRead(item);
    if (item.deliveryId) router.push(`/${side}/delivery/${item.deliveryId}`);
  };

  const handleMarkAllRead = () =>
    attempt(notificationsApi.markAllAsRead, () => {
      setItems((current) => current.map((n) => ({ ...n, isRead: true })));
      setUnread(0);
    });

  const handleDeleteAll = () =>
    Alert.alert("Delete all notifications", "This will permanently remove all your notifications.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete all",
        style: "destructive",
        onPress: () =>
          attempt(notificationsApi.removeAll, () => {
            setItems([]);
            setUnread(0);
          }),
      },
    ]);

  const handleOpenMenu = () => {
    Alert.alert("Notifications", undefined, [
      { text: "Mark all as read", onPress: handleMarkAllRead },
      { text: "Delete all", style: "destructive", onPress: handleDeleteAll },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  return (
    <Screen scroll={false}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
          accessibilityLabel="Back"
        >
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Notifications</Text>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={handleOpenMenu}
          accessibilityLabel="More"
          activeOpacity={0.7}
        >
          <Ionicons name="ellipsis-vertical" size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <Reveal index={index}>
            <NotificationRow item={item} onPress={() => handleOpen(item)} />
          </Reveal>
        )}
        renderSectionHeader={({ section }) => <SectionHeader section={section} />}
        contentContainerStyle={[styles.listContent, sections.length === 0 && styles.listEmpty]}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
        refreshControl={
          <RefreshControl refreshing={false} onRefresh={refresh} tintColor={colors.primary} />
        }
        onEndReached={loadMore}
        ListHeaderComponent={<ErrorBanner message={error} />}
        ListEmptyComponent={
          isLoading ? <SkeletonCards count={4} /> : error ? undefined : <NoNotifications />
        }
      />
    </Screen>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  STYLES                                    */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  /* ---------------------------------------------------------------------- */
  /* Header                                                                 */
  /* ---------------------------------------------------------------------- */

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  backButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: fontSize.lg,
    color: colors.textPrimary,
    textAlign: "center",
  },

  menuButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },

  /* ---------------------------------------------------------------------- */
  /* Section header                                                         */
  /* ---------------------------------------------------------------------- */

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 18,
    paddingBottom: 8,
    backgroundColor: colors.background,
  },

  sectionTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },

  sectionUnreadCount: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textSecondary,
    textTransform: "none",
  },

  /* ---------------------------------------------------------------------- */
  /* List                                                                   */
  /* ---------------------------------------------------------------------- */

  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
    backgroundColor: colors.background,
  },

  listEmpty: {
    flex: 1,
  },

  /* ---------------------------------------------------------------------- */
  /* Notification Item                                                      */
  /* ---------------------------------------------------------------------- */

  notificationItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 14,
    marginBottom: 10,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },

  notificationUnread: {
    borderColor: `${colors.primary}40`,
    backgroundColor: `${colors.primary}0A`,
  },

  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    flexShrink: 0,
  },

  contentContainer: {
    flex: 1,
    minWidth: 0,
    paddingRight: 8,
  },

  notificationTitle: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    color: colors.textPrimary,
    marginBottom: 3,
  },

  notificationTitleUnread: {
    fontFamily: fonts.bold,
  },

  body: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 17,
  },

  metaContainer: {
    alignItems: "flex-end",
    flexShrink: 0,
    marginLeft: 8,
    gap: 6,
  },

  timestamp: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.textSecondary,
  },

  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: colors.primary,
  },

  /* ---------------------------------------------------------------------- */
  /* Empty State                                                            */
  /* ---------------------------------------------------------------------- */

  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingVertical: 80,
  },
});
