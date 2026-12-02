import { getDb, initDatabase } from "../sqlite";
import { HospitalSchema } from "@/validation/hospitals/schemas/hospital.schema";

/* ==========================================================================
   HOSPITAL REPOSITORY
   ========================================================================== */

export async function saveHospitalOffline(hospital: HospitalSchema): Promise<void> {
    try {
        await initDatabase();
        const db = getDb();
        const now = new Date().toISOString();
        const rawJson = JSON.stringify({
            hospital_name: hospital.hospital_name,
            location: hospital.location,
            phone_number: hospital.phone_number,
            path_image: hospital.path_image,
        });

        await db.runAsync(
            `INSERT OR REPLACE INTO hospital_info (id, hospital_id, name, location, phone_number, path_image, raw_json, updated_at)
             VALUES (1, ?, ?, ?, ?, ?, ?, ?)`,
            [
                (hospital as HospitalSchema & { hospital_id?: number }).hospital_id ?? null,
                hospital.hospital_name || "",
                hospital.location || "",
                hospital.phone_number || "",
                typeof hospital.path_image === "string" ? hospital.path_image : null,
                rawJson,
                now,
            ]
        );
    } catch (error) {
        console.warn("Error saving hospital offline:", error);
    }
}

export async function getHospitalOffline(): Promise<HospitalSchema | null> {
    try {
        await initDatabase();
        const db = getDb();
        const row = await db.getFirstAsync<{ raw_json: string }>(
            `SELECT raw_json FROM hospital_info WHERE id = 1`
        );
        if (row && row.raw_json) {
            return JSON.parse(row.raw_json) as HospitalSchema;
        }
    } catch (error) {
        console.warn("Error reading hospital offline:", error);
    }
    return null;
}

