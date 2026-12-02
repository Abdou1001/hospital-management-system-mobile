import type { AxiosRequestConfig, AxiosResponse } from "axios";
import { getIsOnline } from "@/store/network.store";
import {
    getSyncMetadata,
    saveSyncMetadata,
} from "@/services/database/offlineRepository";

export type ConditionalSyncResult<T> =
    | { kind: "updated"; data: T }
    | { kind: "not-modified" }
    | { kind: "offline" };

type ConditionalSyncOptions<T> = {
    resourceKey: string;
    userId?: number | null;
    request: (config: AxiosRequestConfig) => Promise<AxiosResponse<T>>;
    save: (data: T) => Promise<void>;
};

const inFlightRequests = new Map<string, Promise<ConditionalSyncResult<unknown>>>();

const requestKey = (resourceKey: string, userId?: number | null) =>
    `${userId ?? "public"}:${resourceKey}`;

/**
 * Revalidates one local resource without duplicating concurrent requests.
 * A 304 only advances last_checked_at; a 200 updates SQLite before its metadata.
 */
export function conditionalSync<T>(
    options: ConditionalSyncOptions<T>,
): Promise<ConditionalSyncResult<T>> {
    const key = requestKey(options.resourceKey, options.userId);
    const pending = inFlightRequests.get(key);
    if (pending) return pending as Promise<ConditionalSyncResult<T>>;

    const operation = (async (): Promise<ConditionalSyncResult<T>> => {
        if (!getIsOnline()) return { kind: "offline" };

        const metadata = await getSyncMetadata(options.resourceKey, options.userId);
        const response = await options.request({
            headers: metadata?.etag && metadata.is_complete === 1
                ? { "If-None-Match": metadata.etag }
                : undefined,
            validateStatus: (status) => status === 200 || status === 304,
        });

        const checkedAt = new Date().toISOString();
        if (response.status === 304 && metadata?.is_complete === 1) {
            await saveSyncMetadata(
                options.resourceKey,
                { last_checked_at: checkedAt },
                options.userId,
            );
            return { kind: "not-modified" };
        }

        if (response.status === 304) {
            const fullResponse = await options.request({
                validateStatus: (status) => status === 200,
            });
            await options.save(fullResponse.data);
            await saveSyncMetadata(options.resourceKey, {
                etag: fullResponse.headers.etag ?? null,
                last_synced_at: checkedAt,
                last_checked_at: checkedAt,
                is_complete: 1,
            }, options.userId);
            return { kind: "updated", data: fullResponse.data };
        }

        await options.save(response.data);
        await saveSyncMetadata(
            options.resourceKey,
            {
                etag: response.headers.etag ?? null,
                last_synced_at: checkedAt,
                last_checked_at: checkedAt,
                is_complete: 1,
            },
            options.userId,
        );
        return { kind: "updated", data: response.data };
    })();

    inFlightRequests.set(key, operation as Promise<ConditionalSyncResult<unknown>>);
    return operation.finally(() => inFlightRequests.delete(key));
}
