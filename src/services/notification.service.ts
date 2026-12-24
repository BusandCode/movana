import Constants from "expo-constants";
import * as Device from "expo-device";
import { isRunningInExpoGo } from "expo";
import { Platform } from "react-native";
import { notificationsApi } from "@/api/endpoints/notifications.api";

// Expo Go has no push alerts, and on Android just loading the package there stops the app.
const Notifications: typeof import("expo-notifications") | null = isRunningInExpoGo()
  ? null
  : require("expo-notifications");

Notifications?.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

class NotificationService {
  /** This phone's address for alerts, once the server knows it. */
  private token: string | null = null;

  /** Asks for permission and signs this phone up for alerts. Needs a real phone and an installed build. */
  async register(): Promise<void> {
    if (!Notifications || !Device.isDevice) return;
    if (Platform.OS === "android") {
      // Android 13 only shows the permission question once a channel exists.
      await Notifications.setNotificationChannelAsync("default", {
        name: "Deliveries",
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#2563EB",
      });
    }
    const current = await Notifications.getPermissionsAsync();
    const { granted } = current.granted ? current : await Notifications.requestPermissionsAsync();
    if (!granted) return;

    const projectId: string | undefined = Constants.expoConfig?.extra?.eas?.projectId;
    const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
    await notificationsApi.registerPushToken(data);
    this.token = data;
  }

  /** Calls back when the customer taps an alert, also when that is what started the app. */
  onOpened(handler: (data: Record<string, unknown>) => void): () => void {
    if (!Notifications) return () => undefined;
    const { getLastNotificationResponse, clearLastNotificationResponse } = Notifications;
    const openLast = () => {
      const data = getLastNotificationResponse()?.notification.request.content.data;
      if (!data) return;
      clearLastNotificationResponse();
      handler(data);
    };
    openLast();
    const listener = Notifications.addNotificationResponseReceivedListener(openLast);
    return () => listener.remove();
  }

  /** Forgets this phone's address and returns it, so signing out can remove it from the server. */
  takeToken(): string | null {
    const { token } = this;
    this.token = null;
    return token;
  }
}

export const notificationService = new NotificationService();
