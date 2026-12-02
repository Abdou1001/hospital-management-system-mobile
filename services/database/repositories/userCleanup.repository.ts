import { getDb, initDatabase } from "../sqlite";
import { clearSyncMetadata } from "./syncMetadata.repository";

/* ==========================================================================
   USER CLEANUP / LOGOUT ACCOUNT ISOLATION REPOSITORY
   ========================================================================== */

export async function clearUserOfflineData(userId?: number): Promise<void> {
    try {
        await initDatabase();
        const db = getDb();
        // Migration v2 removes these tables. Keep this idempotent for upgrades
        // interrupted before migration completed, without touching public data.
        await db.execAsync("DROP TABLE IF EXISTS appointments; DROP TABLE IF EXISTS notifications;");
        await clearSyncMetadata(userId);
    } catch (error) {
        console.warn("Error clearing user offline data:", error);
    }
}

