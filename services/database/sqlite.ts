import * as SQLite from "expo-sqlite";

let dbInstance: SQLite.SQLiteDatabase | null = null;
let isInitialized = false;

/**
 * Returns the singleton SQLite database instance.
 */
export function getDb(): SQLite.SQLiteDatabase {
    if (!dbInstance) {
        dbInstance = SQLite.openDatabaseSync("hospital_offline.db");
    }
    return dbInstance;
}

/**
 * Initializes tables and indexes idempotently.
 */
export async function initDatabase(): Promise<void> {
    if (isInitialized) return;
    try {
        const db = getDb();

        await db.execAsync(`
            PRAGMA journal_mode = WAL;
            PRAGMA foreign_keys = ON;

            -- 1. Hospital Info Table
            CREATE TABLE IF NOT EXISTS hospital_info (
                id INTEGER PRIMARY KEY CHECK (id = 1),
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
                is_hidden INTEGER DEFAULT 0,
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
                raw_json TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            -- 8. Appointments Table (Isolated by user_id)
            CREATE TABLE IF NOT EXISTS appointments (
                appointment_id INTEGER PRIMARY KEY,
                user_id INTEGER NOT NULL,
                doctor_id INTEGER,
                schedule_id INTEGER,
                patient_name TEXT,
                patient_phone TEXT,
                patient_age REAL,
                patient_gender TEXT,
                notes TEXT,
                payment_receipt TEXT,
                appointment_date TEXT,
                status TEXT,
                admin_notes TEXT,
                doctor_fee REAL DEFAULT 0,
                platform_fee REAL DEFAULT 0,
                total_amount REAL DEFAULT 0,
                raw_json TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_appointments_user ON appointments(user_id);
            CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
            CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);

            -- 9. Notifications Table (Isolated by user_id)
            CREATE TABLE IF NOT EXISTS notifications (
                notification_id INTEGER PRIMARY KEY,
                user_id INTEGER,
                title TEXT,
                message TEXT,
                type TEXT,
                created_at TEXT,
                is_read INTEGER DEFAULT 0,
                raw_json TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
            CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(is_read);

            -- 10. Per-resource synchronization metadata. A NULL user_id is used for public data.
            CREATE TABLE IF NOT EXISTS sync_metadata (
                resource_key TEXT NOT NULL,
                user_id INTEGER,
                etag TEXT,
                last_synced_at TEXT,
                last_checked_at TEXT NOT NULL,
                PRIMARY KEY (resource_key, user_id)
            );
            CREATE INDEX IF NOT EXISTS idx_sync_metadata_checked ON sync_metadata(last_checked_at);
        `);

        isInitialized = true;
    } catch (error) {
        console.error("Failed to initialize SQLite database:", error);
    }
}
