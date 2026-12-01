import { getDb, initDatabase } from "../sqlite";
import { clearSyncMetadata } from "./syncMetadata.repository";

/* ==========================================================================
   USER CLEANUP / LOGOUT ACCOUNT ISOLATION REPOSITORY
   ========================================================================== */

export async function clearUserOfflineData(userId?: number): Promise<void> {
    try {
        await initDatabase();
        const db = getDb();

        if (userId) {
            await db.runAsync(`DELETE FROM appointments WHERE user_id = ?`, [userId]);
            await db.runAsync(`DELETE FROM notifications WHERE user_id = ?`, [userId]);
        } else {
            // If no specific userId, clear all user-specific data
            await db.runAsync(`DELETE FROM appointments`);
            await db.runAsync(`DELETE FROM notifications`);
        }
        await clearSyncMetadata(userId);
    } catch (error) {
        console.warn("Error clearing user offline data:", error);
    }
}

