import type {Query, QueryClient} from "@tanstack/react-query";
import * as Notifications from "expo-notifications";
import {Platform} from "react-native";
import {useAuthStore} from "@/store/auth.store";
import {useNotificationStore} from "@/store/notification.store";
import {clearDeviceRegistration} from "@/services/notifications/registerForPushNotifications";
import {clearCachedUserOffline} from "./offlineAuth";

// Retain only known public resources. New query types are private by default.
const publicResources = new Set([
    "get-Hospital", "ad", "ads", "bank-accounts", "department", "departments",
    "doctor", "doctors", "department-doctors", "doctor-departments",
    "doctor-departments-by-doctor", "doctor-schedule", "doctor-schedules", "doctor-schedules-by-doctor",
]);
const isPrivate = ({queryKey}: Query) => !publicResources.has(String(queryKey[0]));

export async function clearAccountSession(client: QueryClient) {
    await client.cancelQueries({predicate: isPrivate});
    // Remove private queries before clearing the session. The current-user
    // query is updated only after device cleanup so the guest registration
    // cannot race with clearDeviceRegistration and lose its device id.
    client.removeQueries({predicate: (query) => isPrivate(query) && query.queryKey[0] !== "current-user"});
    client.getMutationCache().clear();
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

    // Keep the subscribed session query alive with its cleared value.
    client.setQueryData(["current-user"], null);
}
