import api from "@/lib/axios";
import { AdsFilters } from "@/types/filter";
import {
    getAdsOffline,
    saveAdsOffline,
} from "@/services/database/offlineRepository";
import { getIsOnline } from "@/store/network.store";

/* -------------------------------------------------------------------------- */
/*                                  Get Ads                                   */
/* -------------------------------------------------------------------------- */

export async function getAds(filters?: AdsFilters) {
    if (!getIsOnline()) {
        const cached = await getAdsOffline(filters);
        if (cached && cached.results.length > 0) {
            return cached;
        }
    }

    try {
        const { data } = await api.get("/ads", {
            params: filters,
        });
        if (Array.isArray(data?.results) && data.results.length > 0) {
            saveAdsOffline(data.results).catch(() => {});
        }
        return data;
    } catch (error) {
        const cached = await getAdsOffline(filters);
        if (cached) return cached;
        throw error;
    }
}

/* -------------------------------------------------------------------------- */
/*                                Get One Ad                                  */
/* -------------------------------------------------------------------------- */

export async function getOneAd(id: number) {
    const { data } = await api.get(`/ads/${id}`);

    return data;
}



