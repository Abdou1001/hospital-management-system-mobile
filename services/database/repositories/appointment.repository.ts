import { getDb, initDatabase } from "../sqlite";
import { Appointment, AppointmentsResponse } from "@/validation/appointments/schemas/appointment.schema";

/* ==========================================================================
   APPOINTMENTS REPOSITORY (ACCOUNT ISOLATED BY user_id)
   ========================================================================== */

export async function saveMyAppointmentsOffline(
    userId: number,
    appointments: Appointment[]
): Promise<void> {
    if (!userId || !Array.isArray(appointments)) return;
    try {
        await initDatabase();
        const db = getDb();
        const now = new Date().toISOString();

        await db.withTransactionAsync(async () => {
            for (const app of appointments) {
                if (!app.appointment_id) continue;
                const rawJson = JSON.stringify(app);
                await db.runAsync(
                    `INSERT OR REPLACE INTO appointments (
                        appointment_id, user_id, doctor_id, schedule_id,
                        patient_name, patient_phone, patient_age, patient_gender,
                        notes, payment_receipt, appointment_date, status,
                        admin_notes, doctor_fee, platform_fee, total_amount,
                        raw_json, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        app.appointment_id,
                        userId,
                        app.doctor_id || null,
                        app.schedule_id || null,
                        app.patient_name || "",
                        app.patient_phone || "",
                        app.patient_age ?? null,
                        app.patient_gender || null,
                        app.notes || null,
                        app.payment_receipt || null,
                        app.appointment_date || "",
                        app.status || "pending",
                        app.admin_notes || null,
                        app.doctor_fee ?? 0,
                        app.platform_fee ?? 0,
                        app.total_amount ?? 0,
                        rawJson,
                        now,
                    ]
                );
            }
        });
    } catch (error) {
        console.warn("Error saving my appointments offline:", error);
    }
}

export async function getMyAppointmentsOffline(
    userId: number,
    params?: {
        keyword?: string;
        status?: string;
        page?: number;
        limit?: number;
    }
): Promise<AppointmentsResponse> {
    const page = params?.page && params.page > 0 ? params.page : 1;
    const limit = params?.limit && params.limit > 0 ? params.limit : 20;
    const offset = (page - 1) * limit;

    try {
        await initDatabase();
        const db = getDb();

        const conditions: string[] = ["user_id = ?"];
        const queryParams: any[] = [userId];

        if (params?.status && params.status !== "all") {
            conditions.push("status = ?");
            queryParams.push(params.status);
        }

        if (params?.keyword?.trim()) {
            const kw = `%${params.keyword.trim()}%`;
            conditions.push("(patient_name LIKE ? OR patient_phone LIKE ?)");
            queryParams.push(kw, kw);
        }

        const whereClause = `WHERE ${conditions.join(" AND ")}`;

        const countRow = await db.getFirstAsync<{ count: number }>(
            `SELECT COUNT(*) as count FROM appointments ${whereClause}`,
            queryParams
        );
        const totalItems = countRow?.count ?? 0;

        const rows = await db.getAllAsync<{ raw_json: string }>(
            `SELECT raw_json FROM appointments ${whereClause} ORDER BY appointment_id DESC LIMIT ? OFFSET ?`,
            [...queryParams, limit, offset]
        );

        const results: Appointment[] = rows
            .map((r) => {
                try {
                    return JSON.parse(r.raw_json) as Appointment;
                } catch {
                    return null;
                }
            })
            .filter((a): a is Appointment => a !== null);

        const totalPages = Math.ceil(totalItems / limit) || 1;
        const nextPage = page < totalPages ? page + 1 : null;
        const prevPage = page > 1 ? page - 1 : null;

        return {
            status: "success",
            message: "حجوزات محملة محلياً",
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
        console.warn("Error reading my appointments offline:", error);
        return {
            status: "success",
            message: "حجوزات محملة محلياً",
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

/* ==========================================================================
   RECEPTION / ALL APPOINTMENTS
   ========================================================================== */

export async function saveReceptionAppointmentsOffline(
    appointments: Appointment[]
): Promise<void> {
    if (!Array.isArray(appointments) || appointments.length === 0) return;
    try {
        await initDatabase();
        const db = getDb();
        const now = new Date().toISOString();

        await db.withTransactionAsync(async () => {
            for (const app of appointments) {
                if (!app.appointment_id) continue;
                const rawJson = JSON.stringify(app);
                await db.runAsync(
                    `INSERT OR REPLACE INTO appointments (
                        appointment_id, user_id, doctor_id, schedule_id,
                        patient_name, patient_phone, patient_age, patient_gender,
                        notes, payment_receipt, appointment_date, status,
                        admin_notes, doctor_fee, platform_fee, total_amount,
                        raw_json, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        app.appointment_id,
                        app.user_id || 0,
                        app.doctor_id || null,
                        app.schedule_id || null,
                        app.patient_name || "",
                        app.patient_phone || "",
                        app.patient_age ?? null,
                        app.patient_gender || null,
                        app.notes || null,
                        app.payment_receipt || null,
                        app.appointment_date || "",
                        app.status || "pending",
                        app.admin_notes || null,
                        app.doctor_fee ?? 0,
                        app.platform_fee ?? 0,
                        app.total_amount ?? 0,
                        rawJson,
                        now,
                    ]
                );
            }
        });
    } catch (error) {
        console.warn("Error saving reception appointments offline:", error);
    }
}

export async function getPendingAppointmentsOffline(
    keyword?: string
): Promise<{ status: string; message: string; count: number; results: Appointment[] }> {
    try {
        await initDatabase();
        const db = getDb();

        const conditions: string[] = ["status = 'pending'"];
        const queryParams: any[] = [];

        if (keyword?.trim()) {
            const kw = `%${keyword.trim()}%`;
            conditions.push("(patient_name LIKE ? OR patient_phone LIKE ?)");
            queryParams.push(kw, kw);
        }

        const whereClause = `WHERE ${conditions.join(" AND ")}`;

        const rows = await db.getAllAsync<{ raw_json: string }>(
            `SELECT raw_json FROM appointments ${whereClause} ORDER BY appointment_id DESC`,
            queryParams
        );

        const results: Appointment[] = rows
            .map((r) => {
                try {
                    return JSON.parse(r.raw_json) as Appointment;
                } catch {
                    return null;
                }
            })
            .filter((a): a is Appointment => a !== null);

        return {
            status: "success",
            message: "الحجوزات المعلقة محملة محلياً",
            count: results.length,
            results,
        };
    } catch (error) {
        console.warn("Error reading pending appointments offline:", error);
        return {
            status: "success",
            message: "الحجوزات المعلقة محملة محلياً",
            count: 0,
            results: [],
        };
    }
}

