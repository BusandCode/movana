import { create } from "zustand";
import { notificationsApi } from "@/api/endpoints/notifications.api";

interface NotificationState {
  unread: number;
  setUnread: (unread: number) => void;
  refreshUnread: () => Promise<void>;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  unread: 0,
  setUnread: (unread) => set({ unread }),
  refreshUnread: async () => {
    const { data } = await notificationsApi.getUnreadCount();
    set({ unread: data.data.unread });
  },
}));
