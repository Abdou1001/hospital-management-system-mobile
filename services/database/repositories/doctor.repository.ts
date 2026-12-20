import { getDb, initDatabase, runPublicTransaction } from "../sqlite";
import { Doctor, DoctorsResponse } from "@/validation/doctors/schemas/doctor.schema";

const publicDoctor = (doctor: Doctor): Doctor => ({
    ...doctor,
    email: undefined,
    phone_number: null,
    notes: null,
});

/* ==========================================================================
   DOCTOR REPOSITORY
   ========================================================================== */

export async function saveDoctorsOffline(doctors: Doctor[]): Promise<void> {
    if (!Array.isArray(doctors) || doctors.length === 0) return;
    try {
        await initDatabase();
        const db = getDb();
        const now = new Date().toISOString();

        await runPublicTransaction(async () => {
            for (const doc of doctors) {
                if (!doc.doctor_id) continue;
                const cachedDoctor = publicDoctor(doc);
                const rawJson = JSON.stringify(cachedDoctor);
                await db.runAsync(
                    `INSERT OR REPLACE INTO doctors (
                        doctor_id, full_name, bio, education, gender,
                        years_exper, path_image, status, consultation_fee,
                        discount_amount, is_hidden, is_booking_open, booking_reopen_at,
                        raw_json, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        doc.doctor_id,
                        doc.full_name || "",
                        doc.bio || null,
                        doc.education || null,
                        doc.gender || "ذكر",
                        doc.years_exper ?? 0,
                        doc.path_image || null,
                        doc.status || "active",
                        doc.consultation_fee ?? 0,
                        doc.discount_amount ?? 0,
                        doc.is_hidden ? 1 : 0,
                        doc.is_booking_open ? 1 : 0,
                        doc.booking_reopen_at ?? null,
                        rawJson,
                        now,
                    ]
                );

                // Save doctor - department associations
                if (Array.isArray(doc.doctor_department)) {
                    for (const dd of doc.doctor_department) {
                        const departId = dd.department?.depart_id;
                        if (departId) {
                            await db.runAsync(
                                `INSERT OR REPLACE INTO doctor_departments (doctor_id, depart_id)
                                 VALUES (?, ?)`,
                                [doc.doctor_id, departId]
                            );
                        }
                    }
                }

                // Save doctor schedules if embedded
                if (Array.isArray(doc.doctor_schedule)) {
                    for (const sched of doc.doctor_schedule) {
                        if (!sched.schedule_id) continue;
                        const schedJson = JSON.stringify({
                            schedule_id: sched.schedule_id,
                            doctor_id: doc.doctor_id,
                            day_of_week: sched.day_of_week,
                            shift_type: sched.shift_type,
                            start_time: sched.start_time,
                            end_time: sched.end_time,
                            status: sched.status,
                            max_patients: sched.max_patients,
                        });
                        await db.runAsync(
                            `INSERT OR REPLACE INTO doctor_schedules (
                                schedule_id, doctor_id, day_of_week, shift_type,
                                start_time, end_time, notes, status, max_patients,
                                raw_json, updated_at
                            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                            [
                                sched.schedule_id,
                                doc.doctor_id,
                                sched.day_of_week || "",
                                sched.shift_type || "",
                                sched.start_time || "",
                                sched.end_time || "",
                                null,
                                sched.status || "active",
                                sched.max_patients ?? 0,
                                schedJson,
                                now,
                            ]
                        );
                    }
                }
            }
        });
    } catch (error) {
        console.warn("Error saving doctors offline:", error);
    }
}

export async function getDoctorsOffline(params?: {
    keyword?: string;
    page?: number;
    limit?: number;
    gender?: string;
    min_experience?: number;
    max_experience?: number;
    min_fee?: number;
    max_fee?: number;
    sort?: string;
}): Promise<DoctorsResponse> {
    const page = params?.page && params.page > 0 ? params.page : 1;
    const limit = params?.limit && params.limit > 0 ? params.limit : 20;
    const offset = (page - 1) * limit;

    try {
        await initDatabase();
        const db = getDb();

        const conditions: string[] = ["is_hidden = 0"];
        const queryParams: any[] = [];

        if (params?.keyword?.trim()) {
            const kw = `%${params.keyword.trim()}%`;
            conditions.push("(full_name LIKE ? OR bio LIKE ? OR education LIKE ?)");
            queryParams.push(kw, kw, kw);
        }

        if (params?.gender) {
            conditions.push("gender = ?");
            queryParams.push(params.gender);
        }

        if (typeof params?.min_experience === "number") {
            conditions.push("years_exper >= ?");
            queryParams.push(params.min_experience);
        }

        if (typeof params?.max_experience === "number") {
            conditions.push("years_exper <= ?");
            queryParams.push(params.max_experience);
        }

        if (typeof params?.min_fee === "number") {
            conditions.push("consultation_fee >= ?");
            queryParams.push(params.min_fee);
        }

        if (typeof params?.max_fee === "number") {
            conditions.push("consultation_fee <= ?");
            queryParams.push(params.max_fee);
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

        let orderBy = "ORDER BY full_name ASC";
        if (params?.sort === "-created_at") {
            orderBy = "ORDER BY doctor_id DESC";
        } else if (params?.sort === "consultation_fee") {
            orderBy = "ORDER BY consultation_fee ASC";
        } else if (params?.sort === "-consultation_fee") {
            orderBy = "ORDER BY consultation_fee DESC";
        }

        const countRow = await db.getFirstAsync<{ count: number }>(
            `SELECT COUNT(*) as count FROM doctors ${whereClause}`,
            queryParams
        );
        const totalItems = countRow?.count ?? 0;

        const rows = await db.getAllAsync<{ raw_json: string }>(
            `SELECT raw_json FROM doctors ${whereClause} ${orderBy} LIMIT ? OFFSET ?`,
            [...queryParams, limit, offset]
        );

        const results: Doctor[] = rows
            .map((r) => {
                try {
                    return JSON.parse(r.raw_json) as Doctor;
                } catch {
                    return null;
                }
            })
            .filter((d): d is Doctor => d !== null);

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
        console.warn("Error reading doctors offline:", error);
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

export async function getDoctorOffline(id: number): Promise<Doctor | null> {
    try {
        await initDatabase();
        const db = getDb();
        const row = await db.getFirstAsync<{ raw_json: string }>(
            `SELECT raw_json FROM doctors WHERE doctor_id = ?`,
            [id]
        );
        if (row && row.raw_json) {
            return JSON.parse(row.raw_json) as Doctor;
        }
    } catch (error) {
        console.warn("Error reading doctor offline:", error);
    }
    return null;
}

export async function getDoctorsByDepartmentOffline(departId: number): Promise<Doctor[]> {
    try {
        await initDatabase();
        const db = getDb();
        const rows = await db.getAllAsync<{ raw_json: string }>(
            `SELECT d.raw_json
             FROM doctors d
             INNER JOIN doctor_departments dd ON d.doctor_id = dd.doctor_id
             WHERE dd.depart_id = ? AND d.is_hidden = 0
             ORDER BY d.full_name ASC`,
            [departId]
        );

        return rows
            .map((r) => {
                try {
                    return JSON.parse(r.raw_json) as Doctor;
                } catch {
                    return null;
                }
            })
            .filter((d): d is Doctor => d !== null);
    } catch (error) {
        console.warn("Error reading doctors by department offline:", error);
        return [];
    }
}

