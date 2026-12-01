import api from "@/lib/axios";
import { HospitalSchema } from "@/validation/hospitals/schemas/hospital.schema";
import {
    saveHospitalOffline,
    getHospitalOffline,
} from "@/services/database/offlineRepository";
import { getIsOnline } from "@/store/network.store";
import { conditionalSync } from "@/services/sync/conditionalSync";

const HOSPITAL_RESOURCE_KEY = "hospital";

const syncHospital = () =>
    conditionalSync({
        resourceKey: HOSPITAL_RESOURCE_KEY,
        request: (config) => api.get<{ results: HospitalSchema }>("/hospital", config),
        save: async (data) => {
            if (data.results) await saveHospitalOffline(data.results);
        },
    });

// getHospital
export const getHospital = async (): Promise<HospitalSchema> => {
    const cached = await getHospitalOffline();
    if (cached) {
        if (getIsOnline()) void syncHospital().catch(() => undefined);
        return cached;
    }

    try {
        const syncResult = await syncHospital();
        if (syncResult.kind === "updated") return syncResult.data.results;
        throw new Error("لا توجد نسخة محلية من بيانات المستشفى");
    } catch (error) {
        const cached = await getHospitalOffline();
        if (cached) return cached;
        throw error;
    }
};
