import AsyncStorage from "@react-native-async-storage/async-storage";
import { create, isAxiosError, type AxiosRequestConfig } from "axios";
import { getIsOnline, refreshNetworkState } from "@/store/network.store";
import { openOfflineModalGlobal } from "@/store/offlineModal.store";
import {useDeviceStore} from "@/store/device.store";

export const DEVICE_ID_STORAGE_KEY = "@hospital_device_id";

let cachedDeviceId: string | null = null;
let deviceReadyResolver: ((id: string) => void) | null = null;
let deviceReadyPromise: Promise<string> | null = null;

export const setCachedDeviceId = (id: string | number | null) => {
    cachedDeviceId = id !== null && id !== undefined ? String(id) : null;
    useDeviceStore.getState().setDeviceId(cachedDeviceId);
    if (!cachedDeviceId) {
        deviceReadyResolver?.("");
        deviceReadyResolver = null;
        deviceReadyPromise = null;
    }
    if (cachedDeviceId && deviceReadyResolver) {
        deviceReadyResolver(cachedDeviceId);
        deviceReadyResolver = null;
    }
};

export const getCachedDeviceId = (): string | null => cachedDeviceId;

export const waitForDeviceId = async (
    timeoutMs = 2500,
): Promise<string | null> => {
    if (cachedDeviceId) return cachedDeviceId;
    try {
        const storedId = await AsyncStorage.getItem(DEVICE_ID_STORAGE_KEY);
        if (storedId) {
            cachedDeviceId = storedId;
            return storedId;
        }
    } catch {
        // ignore
    }

    if (!deviceReadyPromise) {
        deviceReadyPromise = new Promise((resolve) => {
            deviceReadyResolver = resolve;
            setTimeout(() => resolve(""), timeoutMs);
        });
    }

    const resolved = await deviceReadyPromise;
    return resolved || cachedDeviceId;
};

const api = create({
    baseURL: process.env.EXPO_PUBLIC_API_URL,
    withCredentials: true,
    timeout: 30000,
});

const CONNECTION_IDLE_MS = 5000;
let lastResponseAt = 0;
api.interceptors.response.use((response) => {
    lastResponseAt = Date.now();
    return response;
});

/** A stale connection can fail on its first use after filling in a long form.
 * Reconnect with a read-only request. Never replay a POST with an unknown outcome.
 */
export async function postSubmission(
    url: "/auth/register" | "/appointments",
    body: unknown,
    config?: AxiosRequestConfig,
) {
    const reconnecting = !getIsOnline();
    if (reconnecting) await refreshNetworkState();

    const baseURL = api.defaults.baseURL;
    const idle = Date.now() - lastResponseAt > CONNECTION_IDLE_MS;
    if (getIsOnline() && baseURL && /^https?:\/\//i.test(baseURL) && (idle || reconnecting)) {
        const health = new URL("/health", baseURL).href;
        const options = {timeout: 4000, headers: {"Cache-Control": "no-cache"}};
        try {
            await api.get(health, options);
        } catch (error) {
            // A proxy may not expose /health. It must not block the actual request.
            if (isAxiosError(error) && !error.response && getIsOnline()) {
                await api.get(health, options).catch(() => undefined);
            }
        }
    }
    const response = await api.post(url, body, config);
    if (response.data?.status !== "success") throw new Error("Unconfirmed submission");
    return response;
}

api.interceptors.request.use(async (config) => {
    // 1. Guard all Backend-dependent mutations when offline
    const method = (config.method || "get").toLowerCase();
    if (method !== "get" && !getIsOnline()) {
        openOfflineModalGlobal();
        const offlineError: any = new Error("لا يوجد اتصال بالإنترنت");
        offlineError.isOfflineBlocked = true;
        return Promise.reject(offlineError);
    }

    try {
        if (!config.headers["x-device-id"]) {
            let deviceId = cachedDeviceId;
            if (!deviceId) {
                deviceId = await AsyncStorage.getItem(DEVICE_ID_STORAGE_KEY);
                if (deviceId) {
                    cachedDeviceId = deviceId;
                }
            }

            // For notifications endpoints, wait briefly for device registration if not ready yet
            if (!deviceId && config.url?.includes("notification")) {
                deviceId = await waitForDeviceId(2500);
            }

            if (deviceId) {
                config.headers["x-device-id"] = deviceId;
            }
        }
    } catch {
        // Fallback gracefully
    }
    return config;
});

export default api;
