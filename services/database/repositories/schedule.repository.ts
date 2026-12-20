import { getDb, initDatabase, runPublicTransaction } from "../sqlite";
import { DoctorScheduleItem } from "@/api/doctor-schedules.api";

/* ==========================================================================
   DOCTOR SCHEDULES REPOSITORY
   ========================================================================== */

export async function saveDoctorSchedulesOffline(
    doctorId: number,
    schedules: DoctorScheduleItem[]
): Promise<void> {
    if (!Array.isArray(schedules)) return;
    try {
        await initDatabase();
        const db = getDb();
        const now = new Date().toISOString();

        await runPublicTransaction(async () => {
            for (const sched of schedules) {
                if (!sched.schedule_id) continue;
                const rawJson = JSON.stringify({
                    schedule_id: sched.schedule_id,
                    doctor_id: doctorId,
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
                        doctorId,
                        sched.day_of_week || "",
                        sched.shift_type || "",
                        sched.start_time || "",
                        sched.end_time || "",
                        null,
                        sched.status || "active",
                        sched.max_patients ?? 0,
                        rawJson,
                        now,
                    ]
                );
            }
        });
    } catch (error) {
        console.warn("Error saving doctor schedules offline:", error);
    }
}

export async function getDoctorSchedulesByDoctorOffline(
    doctorId: number
): Promise<{ status: string; message: string; results: DoctorScheduleItem[] }> {
    try {
        await initDatabase();
        const db = getDb();
        const rows = await db.getAllAsync<{ raw_json: string }>(
            `SELECT raw_json FROM doctor_schedules WHERE doctor_id = ? ORDER BY schedule_id ASC`,
            [doctorId]
        );

        const results: DoctorScheduleItem[] = rows
            .map((r) => {
                try {
                    return JSON.parse(r.raw_json) as DoctorScheduleItem;
                } catch {
                    return null;
                }
            })
            .filter((s): s is DoctorScheduleItem => s !== null);

        return {
            status: "success",
            message: "مواعيد الدوام محملة محلياً",
            results,
        };
    } catch (error) {
        console.warn("Error reading doctor schedules offline:", error);
        return {
            status: "success",
            message: "مواعيد الدوام محملة محلياً",
            results: [],
        };
    }
}

