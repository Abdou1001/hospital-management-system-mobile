import type {QueryClient} from "@tanstack/react-query";
import * as Notifications from "expo-notifications";
import {Platform} from "react-native";
import {useAuthStore} from "@/store/auth.store";
import {useNotificationStore} from "@/store/notification.store";
import {clearDeviceRegistration} from "@/services/notifications/registerForPushNotifications";
import {clearCachedUserOffline} from "./offlineAuth";

export async function clearAccountSession(client: QueryClient) {
    await client.cancelQueries();
    client.setQueryData(["current-user"], null);
    client.clear();
    useAuthStore.getState().clearUser();
    useNotificationStore.getState().clearAllNotifications();
    const results = await Promise.allSettled([
        clearDeviceRegistration(),
        clearCachedUserOffline(),
        ...(Platform.OS === "web" ? [] : [
            Notifications.cancelAllScheduledNotificationsAsync(),
            Notifications.dismissAllNotificationsAsync(),
            Notifications.setBadgeCountAsync(0),
        ]),
    ]);
    if (results.some((result) => result.status === "rejected"))
        console.warn("تعذر تنظيف بعض بيانات الجهاز المحلية");
}
