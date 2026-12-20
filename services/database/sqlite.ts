import * as SQLite from "expo-sqlite";

let dbInstance: SQLite.SQLiteDatabase | null = null;
let initialization: Promise<void> | undefined;
let pendingWrite = Promise.resolve();
const SCHEMA_VERSION = 3;

/**
 * Returns the singleton SQLite database instance.
 */
export function getDb(): SQLite.SQLiteDatabase {
    if (!dbInstance) {
        dbInstance = SQLite.openDatabaseSync("hospital_offline.db");
    }
    return dbInstance;
}

// Public resources sync independently, but share one SQLite connection.
// Overlapping BEGIN calls would roll back another resource's image URLs.
export function runPublicTransaction(task: () => Promise<void>): Promise<void> {
    const write = pendingWrite.then(() => getDb().withTransactionAsync(task));
    pendingWrite = write.catch(() => undefined);
    return write;
}

export function initDatabase(): Promise<void> {
    initialization ??= initialize();
    return initialization;
}

async function initialize(): Promise<void> {
    try {
        const db = getDb();

        await db.execAsync(`
            PRAGMA journal_mode = WAL;
            PRAGMA foreign_keys = ON;

            -- 1. Hospital Info Table
            CREATE TABLE IF NOT EXISTS hospital_info (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                hospital_id INTEGER,
                name TEXT,
                location TEXT,
                phone_number TEXT,
                path_image TEXT,
                raw_json TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            -- 2. Departments Table
            CREATE TABLE IF NOT EXISTS departments (
                depart_id INTEGER PRIMARY KEY,
                depart_name TEXT NOT NULL,
                path_image TEXT,
                doctors_count INTEGER DEFAULT 0,
                created_at TEXT,
                raw_json TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_departments_name ON departments(depart_name);

            -- 3. Doctors Table
            CREATE TABLE IF NOT EXISTS doctors (
                doctor_id INTEGER PRIMARY KEY,
                full_name TEXT NOT NULL,
                email TEXT,
                bio TEXT,
                education TEXT,
                gender TEXT,
                years_exper REAL DEFAULT 0,
                phone_number TEXT,
                path_image TEXT,
                notes TEXT,
                status TEXT,
                consultation_fee REAL DEFAULT 0,
                discount_amount REAL NOT NULL DEFAULT 0,
                is_hidden INTEGER DEFAULT 0,
                is_booking_open INTEGER NOT NULL DEFAULT 1,
                booking_reopen_at TEXT,
                raw_json TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_doctors_name ON doctors(full_name);
            CREATE INDEX IF NOT EXISTS idx_doctors_gender ON doctors(gender);
            CREATE INDEX IF NOT EXISTS idx_doctors_hidden ON doctors(is_hidden);

            -- 4. Doctor - Department Linking Table
            CREATE TABLE IF NOT EXISTS doctor_departments (
                doctor_id INTEGER NOT NULL,
                depart_id INTEGER NOT NULL,
                PRIMARY KEY (doctor_id, depart_id)
            );
            CREATE INDEX IF NOT EXISTS idx_doc_dep_depart ON doctor_departments(depart_id);
            CREATE INDEX IF NOT EXISTS idx_doc_dep_doctor ON doctor_departments(doctor_id);

            -- 5. Doctor Schedules Table
            CREATE TABLE IF NOT EXISTS doctor_schedules (
                schedule_id INTEGER PRIMARY KEY,
                doctor_id INTEGER NOT NULL,
                day_of_week TEXT,
                shift_type TEXT,
                start_time TEXT,
                end_time TEXT,
                notes TEXT,
                status TEXT,
                max_patients INTEGER DEFAULT 0,
                raw_json TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_schedules_doctor ON doctor_schedules(doctor_id);

            -- 6. Advertisements Table
            CREATE TABLE IF NOT EXISTS ads (
                ad_id INTEGER PRIMARY KEY,
                title TEXT,
                content TEXT,
                path_image TEXT,
                status TEXT,
                expired TEXT,
                created_at TEXT,
                start_date TEXT,
                end_date TEXT,
                raw_json TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_ads_status_expired ON ads(status, expired);

            -- 7. Bank Accounts Table
            CREATE TABLE IF NOT EXISTS bank_accounts (
                bank_account_id INTEGER PRIMARY KEY,
                name TEXT NOT NULL,
                account_number TEXT NOT NULL,
                path_image TEXT,
                is_active INTEGER DEFAULT 1,
                created_at TEXT,
                raw_json TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            -- Per-resource synchronization metadata. Only public resources are persisted.
            CREATE TABLE IF NOT EXISTS sync_metadata (
                resource_key TEXT NOT NULL,
                user_id INTEGER,
                etag TEXT,
                last_synced_at TEXT,
                last_checked_at TEXT NOT NULL,
                is_complete INTEGER NOT NULL DEFAULT 0,
                PRIMARY KEY (resource_key, user_id)
            );
            CREATE INDEX IF NOT EXISTS idx_sync_metadata_checked ON sync_metadata(last_checked_at);
        `);

        const version = await db.getFirstAsync<{ user_version: number }>("PRAGMA user_version");
        const currentVersion = version?.user_version ?? 0;
        if (currentVersion < 2) {
            // Version 2 intentionally removes all durable private/medical records.
            // DROP also removes the old indexes; VACUUM prevents their pages from
            // remaining in the main database. SQLite manages WAL/SHM lifecycle.
            await db.execAsync(`
                DROP TABLE IF EXISTS appointments;
                DROP TABLE IF EXISTS notifications;
            `);
        }

        if (currentVersion < 3) {
            // ALTER TABLE is additive so existing public rows remain available.
            // New installations already have these columns; duplicate-column
            // errors are intentionally ignored after verifying table creation.
            const additions = [
                "ALTER TABLE hospital_info ADD COLUMN hospital_id INTEGER",
                "ALTER TABLE doctors ADD COLUMN discount_amount REAL NOT NULL DEFAULT 0",
                "ALTER TABLE doctors ADD COLUMN is_booking_open INTEGER NOT NULL DEFAULT 1",
                "ALTER TABLE doctors ADD COLUMN booking_reopen_at TEXT",
                "ALTER TABLE ads ADD COLUMN start_date TEXT",
                "ALTER TABLE ads ADD COLUMN end_date TEXT",
                "ALTER TABLE bank_accounts ADD COLUMN created_at TEXT",
                "ALTER TABLE sync_metadata ADD COLUMN is_complete INTEGER NOT NULL DEFAULT 0",
            ];
            for (const sql of additions) {
                try {
                    await db.execAsync(sql);
                } catch (error) {
                    if (!String(error).includes("duplicate column")) throw error;
                }
            }
            // Resource representation changed: force unconditional refresh.
            await db.withTransactionAsync(async () => {
                // Remove formerly cached private doctor fields from legacy JSON.
                // json_object is provided by the SQLite build used by expo-sqlite.
                await db.execAsync(`
                    UPDATE doctors SET raw_json = json_object(
                        'doctor_id', doctor_id,
                        'full_name', full_name,
                        'bio', bio,
                        'education', education,
                        'gender', gender,
                        'years_exper', years_exper,
                        'path_image', path_image,
                        'status', status,
                        'consultation_fee', consultation_fee,
                        'discount_amount', discount_amount,
                        'is_hidden', is_hidden,
                        'is_booking_open', is_booking_open,
                        'booking_reopen_at', booking_reopen_at,
                        'doctor_department', json('[]'),
                        'doctor_schedule', json('[]')
                    );
                    UPDATE doctor_schedules SET notes = NULL,
                        raw_json = json_object(
                            'schedule_id', schedule_id,
                            'doctor_id', doctor_id,
                            'day_of_week', day_of_week,
                            'shift_type', shift_type,
                            'start_time', start_time,
                            'end_time', end_time,
                            'status', status,
                            'max_patients', max_patients
                        );
                `);
                await db.runAsync("UPDATE sync_metadata SET etag = NULL, is_complete = 0");
                await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION}`);
            });
        }

        if (currentVersion < 2) {
            await db.execAsync("VACUUM;");
        }
    } catch (error) {
        initialization = undefined;
        console.error("Failed to initialize SQLite database:", error);
    }
}
