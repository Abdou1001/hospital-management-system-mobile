import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {isAxiosError} from "axios";
import { registerDeviceApi, removeDeviceApi } from "@/api/devices.api";
import { DEVICE_ID_STORAGE_KEY, setCachedDeviceId } from "@/lib/axios";

export const EXPO_PUSH_TOKEN_KEY = "@hospital_expo_push_token";
const FALLBACK_TOKEN_KEY = "@hospital_device_fallback_token";
let registrationVersion = 0;
let pendingRegistration: ReturnType<typeof registerDeviceApi> | undefined;

// Stop registration before releasing a shared phone. The API verifies ownership.
export async function detachCurrentDevice() {
    registrationVersion++;
    const pending = await pendingRegistration?.catch(() => undefined);
    const token = pending?.results?.expo_push_token ?? await AsyncStorage.getItem(EXPO_PUSH_TOKEN_KEY);
    if (!token) return;
    try {
        await removeDeviceApi({expo_push_token: token});
    } catch (error) {
        if (!isAxiosError(error) || ![401, 404].includes(error.response?.status ?? 0)) throw error;
    }
}

export async function clearDeviceRegistration() {
    registrationVersion++;
    pendingRegistration = undefined;
    setCachedDeviceId(null);
    await AsyncStorage.multiRemove([DEVICE_ID_STORAGE_KEY, EXPO_PUSH_TOKEN_KEY, FALLBACK_TOKEN_KEY]);
}

async function getOrCreateFallbackToken(version: number): Promise<string | null> {
    const existing = await AsyncStorage.getItem(FALLBACK_TOKEN_KEY);
    if (version !== registrationVersion) return null;
    if (existing) return existing;
    const newToken = `ExponentPushToken[dev-${Platform.OS}-${Date.now()}-${Math.random().toString(36).substring(2, 8)}]`;
    await AsyncStorage.setItem(FALLBACK_TOKEN_KEY, newToken);
    return newToken;
}

export async function registerForPushNotificationsAsync({
    requestPermission = true,
}: {requestPermission?: boolean} = {}): Promise<string | null> {
    const version = ++registrationVersion;
    try {
        // إعداد قناة الإشعارات في Android
        if (Platform.OS === "android") {
            await Notifications.setNotificationChannelAsync("default", {
                name: "default",
                importance: Notifications.AndroidImportance.MAX,
            });
        }

        let pushToken: string | null = null;

        if (requestPermission) {
            try {
                // هل المستخدم أعطى الصلاحية سابقًا؟
                const { status: existingStatus } = await Notifications.getPermissionsAsync();
                let finalStatus = existingStatus;

                // إذا لم يعطِ الصلاحية، نطلبها
                if (existingStatus !== "granted") {
                    const { status } = await Notifications.requestPermissionsAsync();
                    finalStatus = status;
                }

                if (finalStatus === "granted") {
                    const projectId =
                        Constants.expoConfig?.extra?.eas?.projectId ??
                        Constants.easConfig?.projectId;

                    if (projectId) {
                        const tokenData = await Notifications.getExpoPushTokenAsync({
                            projectId,
                        });
                        pushToken = tokenData.data;
                    }
                }
            } catch {
                // In-app notifications remain available without remote push.
            }
        }

        // إذا لم يتوفر توكن حقيقي (محاكي أو رفض الإذن)، نستخدم معرّف محلي مستمر لتسجيل الجهاز
        if (!pushToken) {
            pushToken = await getOrCreateFallbackToken(version);
        }

        if (pushToken && version === registrationVersion) {
            const previous = await AsyncStorage.getItem(EXPO_PUSH_TOKEN_KEY);
            if (version !== registrationVersion) return null;
            if (previous && previous !== pushToken) {
                await removeDeviceApi({expo_push_token: previous}).catch(() => undefined);
                if (version !== registrationVersion) return null;
            }

            // تسجيل الجهاز لدى الباك اند
            try {
                const task = registerDeviceApi({
                    expo_push_token: pushToken,
                    platform: Platform.OS,
                });

                pendingRegistration = task;
                const response = await task;
                if (version === registrationVersion && response?.results?.device_id) {
                    const deviceId = String(response.results.device_id);
                    await AsyncStorage.multiSet([
                        [EXPO_PUSH_TOKEN_KEY, pushToken],
                        [DEVICE_ID_STORAGE_KEY, deviceId],
                    ]);
                    if (version === registrationVersion) setCachedDeviceId(deviceId);
                }
            } catch {
                console.warn("تعذر تسجيل الجهاز للإشعارات");
            } finally {
                if (version === registrationVersion) pendingRegistration = undefined;
            }
        }

        return pushToken;
    } catch {
        console.warn("تعذر إعداد الإشعارات");
        return null;
    }
}
