import { getDb, initDatabase } from "../sqlite";

export interface SyncMetadata {
    etag: string | null;
    last_synced_at: string | null;
    last_checked_at: string;
    is_complete: number;
}

const publicUserKey = -1;

const getUserKey = (userId?: number | null) => userId ?? publicUserKey;

export async function getSyncMetadata(
    resourceKey: string,
    userId?: number | null,
): Promise<SyncMetadata | null> {
    await initDatabase();
    return getDb().getFirstAsync<SyncMetadata>(
        `SELECT etag, last_synced_at, last_checked_at, is_complete
         FROM sync_metadata
         WHERE resource_key = ? AND user_id = ?`,
        [resourceKey, getUserKey(userId)],
    );
}

export async function saveSyncMetadata(
    resourceKey: string,
    metadata: Partial<SyncMetadata>,
    userId?: number | null,
): Promise<void> {
    await initDatabase();
    const db = getDb();
    const existing = await getSyncMetadata(resourceKey, userId);
    const now = new Date().toISOString();

    await db.runAsync(
        `INSERT INTO sync_metadata (resource_key, user_id, etag, last_synced_at, last_checked_at, is_complete)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(resource_key, user_id) DO UPDATE SET
             etag = excluded.etag,
             last_synced_at = excluded.last_synced_at,
             last_checked_at = excluded.last_checked_at,
             is_complete = excluded.is_complete`,
        [
            resourceKey,
            getUserKey(userId),
            metadata.etag ?? existing?.etag ?? null,
            metadata.last_synced_at ?? existing?.last_synced_at ?? null,
            metadata.last_checked_at ?? now,
            metadata.is_complete ?? existing?.is_complete ?? 0,
        ],
    );
}

export async function clearSyncMetadata(userId?: number): Promise<void> {
    await initDatabase();
    const db = getDb();

    if (userId === undefined) {
        await db.runAsync("DELETE FROM sync_metadata WHERE user_id != ?", [publicUserKey]);
        return;
    }

    await db.runAsync("DELETE FROM sync_metadata WHERE user_id = ?", [getUserKey(userId)]);
}
