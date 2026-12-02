import { clearUserOfflineData } from "@/services/database/offlineRepository";

/** Private data is online-only. This remains as a safe upgrade cleanup hook. */
export async function clearCachedUserOffline(): Promise<void> {
    await clearUserOfflineData();
}

