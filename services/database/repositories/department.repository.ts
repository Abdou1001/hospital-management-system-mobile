import { getDb, initDatabase, runPublicTransaction } from "../sqlite";
import { Department, DepartmentsResponse } from "@/validation/departments/schemas/department.schema";

/* ==========================================================================
   DEPARTMENT REPOSITORY
   ========================================================================== */

export async function saveDepartmentsOffline(departments: Department[]): Promise<void> {
    if (!Array.isArray(departments) || departments.length === 0) return;
    try {
        await initDatabase();
        const db = getDb();
        const now = new Date().toISOString();

        await runPublicTransaction(async () => {
            for (const dep of departments) {
                if (!dep.depart_id) continue;
                const rawJson = JSON.stringify(dep);
                await db.runAsync(
                    `INSERT OR REPLACE INTO departments (depart_id, depart_name, path_image, doctors_count, created_at, raw_json, updated_at)
                     VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [
                        dep.depart_id,
                        dep.depart_name || "",
                        dep.path_image || null,
                        dep.doctors_count ?? 0,
                        dep.created_at || now,
                        rawJson,
                        now,
                    ]
                );
            }
        });
    } catch (error) {
        console.warn("Error saving departments offline:", error);
    }
}

export async function getDepartmentsOffline(params?: {
    keyword?: string;
    page?: number;
    limit?: number;
    sort?: string;
}): Promise<DepartmentsResponse> {
    const page = params?.page && params.page > 0 ? params.page : 1;
    const limit = params?.limit && params.limit > 0 ? params.limit : 20;
    const offset = (page - 1) * limit;
    const keyword = params?.keyword?.trim();

    try {
        await initDatabase();
        const db = getDb();

        let whereClause = "";
        const queryParams: any[] = [];

        if (keyword) {
            whereClause = "WHERE depart_name LIKE ?";
            queryParams.push(`%${keyword}%`);
        }

        let orderBy = "ORDER BY depart_name ASC";
        if (params?.sort === "most_doctors") {
            orderBy = "ORDER BY doctors_count DESC";
        } else if (params?.sort === "least_doctors") {
            orderBy = "ORDER BY doctors_count ASC";
        }

        const countRow = await db.getFirstAsync<{ count: number }>(
            `SELECT COUNT(*) as count FROM departments ${whereClause}`,
            queryParams
        );
        const totalItems = countRow?.count ?? 0;

        const rows = await db.getAllAsync<{ raw_json: string }>(
            `SELECT raw_json FROM departments ${whereClause} ${orderBy} LIMIT ? OFFSET ?`,
            [...queryParams, limit, offset]
        );

        const results: Department[] = rows
            .map((r) => {
                try {
                    return JSON.parse(r.raw_json) as Department;
                } catch {
                    return null;
                }
            })
            .filter((d): d is Department => d !== null);

        const totalPages = Math.ceil(totalItems / limit) || 1;
        const nextPage = page < totalPages ? page + 1 : null;
        const prevPage = page > 1 ? page - 1 : null;

        return {
            status: "success",
            message: "بيانات محملة محلياً",
            pagination: {
                page,
                limit,
                totalPages,
                totalResults: totalItems,
                nextPage,
                prevPage,
            },
            results,
        };
    } catch (error) {
        console.warn("Error reading departments offline:", error);
        return {
            status: "success",
            message: "بيانات محملة محلياً",
            pagination: {
                page,
                limit,
                totalPages: 0,
                totalResults: 0,
                nextPage: null,
                prevPage: null,
            },
            results: [],
        };
    }
}

export async function getDepartmentOffline(id: number): Promise<Department | null> {
    try {
        await initDatabase();
        const db = getDb();
        const row = await db.getFirstAsync<{ raw_json: string }>(
            `SELECT raw_json FROM departments WHERE depart_id = ?`,
            [id]
        );
        if (row && row.raw_json) {
            return JSON.parse(row.raw_json) as Department;
        }
    } catch (error) {
        console.warn("Error reading department offline:", error);
    }
    return null;
}

