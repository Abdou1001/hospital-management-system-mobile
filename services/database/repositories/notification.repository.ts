import { getDb, initDatabase } from "../sqlite";
import { AppNotification } from "@/types/notifications.type";

/* ==========================================================================
   NOTIFICATIONS REPOSITORY (ACCOUNT ISOLATED)
   ========================================================================== */

export async function saveNotificationsOffline(
    userId: number | null,
    notifications: AppNotification[]
): Promise<void> {
    if (!Array.isArray(notifications) || notifications.length === 0) return;
    try {
        await initDatabase();
        const db = getDb();
        const now = new Date().toISOString();

        await db.withTransactionAsync(async () => {
            for (const notif of notifications) {
                const id = notif.notification_id || Number(notif.id);
                if (!id) continue;
                const rawJson = JSON.stringify(notif);
                await db.runAsync(
                    `INSERT OR REPLACE INTO notifications (
                        notification_id, user_id, title, message, type,
                        created_at, is_read, raw_json, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        id,
                        userId ?? notif.user_id ?? null,
                        notif.title || "",
                        notif.message || "",
                        notif.type || "system",
                        notif.created_at || now,
                        notif.is_read ? 1 : 0,
                        rawJson,
                        now,
                    ]
                );
            }
        });
    } catch (error) {
        console.warn("Error saving notifications offline:", error);
    }
}

export async function getNotificationsOffline(
    userId: number | null
): Promise<AppNotification[]> {
    try {
        await initDatabase();
        const db = getDb();

        const queryParams: any[] = [];
        let whereClause = "";

        if (userId) {
            whereClause = "WHERE user_id = ? OR user_id IS NULL";
            queryParams.push(userId);
        }

        const rows = await db.getAllAsync<{ raw_json: string }>(
            `SELECT raw_json FROM notifications ${whereClause} ORDER BY created_at DESC`,
            queryParams
        );

        return rows
            .map((r) => {
                try {
                    return JSON.parse(r.raw_json) as AppNotification;
                } catch {
                    return null;
                }
            })
            .filter((n): n is AppNotification => n !== null);
    } catch (error) {
        console.warn("Error reading notifications offline:", error);
        return [];
    }
}

