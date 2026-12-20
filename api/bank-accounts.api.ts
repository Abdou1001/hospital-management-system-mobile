import api from "@/lib/axios";
import {
    getBankAccountsOffline,
    saveBankAccountsOffline,
} from "@/services/database/offlineRepository";
import { getIsOnline } from "@/store/network.store";
import { conditionalSync } from "@/services/sync/conditionalSync";

const BANK_ACCOUNTS_RESOURCE_KEY = "bank-accounts";

const syncBankAccounts = () =>
    conditionalSync({
        resourceKey: BANK_ACCOUNTS_RESOURCE_KEY,
        request: (config) => api.get<BankAccountsResponse>("/bank-accounts/", config),
        save: async (data) => {
            await saveBankAccountsOffline(data.results ?? []);
        },
    });

export interface BankAccount {
    bank_account_id: number;
    name: string;
    account_number: string;
    path_image: string | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface BankAccountsResponse {
    status: string;
    message: string;
    results: BankAccount[];
}

export async function getBankAccounts(
    onUpdated?: (data: BankAccountsResponse) => void,
): Promise<BankAccountsResponse> {
    const cached = await getBankAccountsOffline();
    if (cached?.results.length) {
        if (getIsOnline()) {
            void syncBankAccounts().then((result) => {
                if (result.kind === "updated") onUpdated?.(result.data);
            }).catch(() => undefined);
        }
        return cached;
    }

    try {
        const syncResult = await syncBankAccounts();
        if (syncResult.kind === "updated") return syncResult.data;
        if (cached) return cached;
        throw new Error("لا توجد نسخة محلية من الحسابات البنكية");
    } catch (error) {
        const cached = await getBankAccountsOffline();
        if (cached) return cached;
        throw error;
    }
}

