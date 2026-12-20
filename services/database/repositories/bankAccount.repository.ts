import { getDb, initDatabase, runPublicTransaction } from "../sqlite";
import { BankAccount, BankAccountsResponse } from "@/api/bank-accounts.api";

/* ==========================================================================
   BANK ACCOUNTS REPOSITORY
   ========================================================================== */

export async function saveBankAccountsOffline(accounts: BankAccount[]): Promise<void> {
    if (!Array.isArray(accounts) || accounts.length === 0) return;
    try {
        await initDatabase();
        const db = getDb();
        const now = new Date().toISOString();

        await runPublicTransaction(async () => {
            for (const acc of accounts) {
                if (!acc.bank_account_id) continue;
                const rawJson = JSON.stringify(acc);
                await db.runAsync(
                    `INSERT OR REPLACE INTO bank_accounts (
                        bank_account_id, name, account_number, path_image, is_active, raw_json, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [
                        acc.bank_account_id,
                        acc.name || "",
                        acc.account_number || "",
                        acc.path_image || null,
                        acc.is_active ? 1 : 0,
                        rawJson,
                        now,
                    ]
                );
            }
        });
    } catch (error) {
        console.warn("Error saving bank accounts offline:", error);
    }
}

export async function getBankAccountsOffline(): Promise<BankAccountsResponse> {
    try {
        await initDatabase();
        const db = getDb();
        const rows = await db.getAllAsync<{ raw_json: string }>(
            `SELECT raw_json FROM bank_accounts WHERE is_active = 1 ORDER BY bank_account_id ASC`
        );

        const results: BankAccount[] = rows
            .map((r) => {
                try {
                    return JSON.parse(r.raw_json) as BankAccount;
                } catch {
                    return null;
                }
            })
            .filter((a): a is BankAccount => a !== null);

        return {
            status: "success",
            message: "حسابات بنكية محملة محلياً",
            results,
        };
    } catch (error) {
        console.warn("Error reading bank accounts offline:", error);
        return {
            status: "success",
            message: "حسابات بنكية محملة محلياً",
            results: [],
        };
    }
}

