import { getDb, initDatabase, runPublicTransaction } from "../sqlite";

/* ==========================================================================
   ADS REPOSITORY
   ========================================================================== */

export async function saveAdsOffline(ads: any[]): Promise<void> {
    if (!Array.isArray(ads) || ads.length === 0) return;
    try {
        await initDatabase();
        const db = getDb();
        const now = new Date().toISOString();

        await runPublicTransaction(async () => {
            for (const ad of ads) {
                const id = ad.ad_id || ad.id;
                if (!id) continue;
                const rawJson = JSON.stringify(ad);
                await db.runAsync(
                    `INSERT OR REPLACE INTO ads (
                        ad_id, title, content, path_image, status, expired, created_at, raw_json, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        id,
                        ad.title || "",
                        ad.content || "",
                        ad.path_image || ad.image || null,
                        ad.status || "active",
                        String(ad.expired ?? "false"),
                        ad.created_at || now,
                        rawJson,
                        now,
                    ]
                );
            }
        });
    } catch (error) {
        console.warn("Error saving ads offline:", error);
    }
}

export async function getAdsOffline(filters?: {
    status?: string;
    expired?: string;
    page?: number;
    limit?: number;
}): Promise<any> {
    try {
        await initDatabase();
        const db = getDb();

        const conditions: string[] = [];
        const queryParams: any[] = [];

        if (filters?.status) {
            conditions.push("status = ?");
            queryParams.push(filters.status);
        }

        if (filters?.expired !== undefined) {
            conditions.push("expired = ?");
            queryParams.push(String(filters.expired));
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
        const limit = filters?.limit && filters.limit > 0 ? filters.limit : 20;

        const rows = await db.getAllAsync<{ raw_json: string }>(
            `SELECT raw_json FROM ads ${whereClause} ORDER BY ad_id DESC LIMIT ?`,
            [...queryParams, limit]
        );

        const results = rows
            .map((r) => {
                try {
                    return JSON.parse(r.raw_json);
                } catch {
                    return null;
                }
            })
            .filter((a) => a !== null);

        return {
            status: "success",
            message: "إعلانات محملة محلياً",
            results,
        };
    } catch (error) {
        console.warn("Error reading ads offline:", error);
        return {
            status: "success",
            message: "إعلانات محملة محلياً",
            results: [],
        };
    }
}

