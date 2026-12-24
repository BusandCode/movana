import { apiClient } from "@/api/client";
import type { ApiResponse, PaginatedResponse } from "@/api/types/common.types";

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  type: string;
  deliveryId: string | null;
  isRead: boolean;
  createdAt: string;
}

export const notificationsApi = {
  registerPushToken: (expoPushToken: string) =>
    apiClient.post<ApiResponse<null>>("/notifications/register-token", { expoPushToken }),

  getPage: (page: number, pageSize = 30) =>
    apiClient.get<PaginatedResponse<NotificationItem> & { unread: number }>("/notifications", {
      params: { page, pageSize },
    }),

  getUnreadCount: () => apiClient.get<ApiResponse<{ unread: number }>>("/notifications/unread-count"),

  markAsRead: (id: string) => apiClient.patch<ApiResponse<null>>(`/notifications/${id}/read`),

  markAllAsRead: () => apiClient.patch<ApiResponse<null>>("/notifications/read-all"),

  removeAll: () => apiClient.delete<ApiResponse<null>>("/notifications"),
};
