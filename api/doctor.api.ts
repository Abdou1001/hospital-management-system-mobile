import api from "@/lib/axios";
import { DoctorFilters } from "@/types/filter";
import {
    DoctorResponse,
    DoctorsResponse,
} from "@/validation/doctors/schemas/doctor.schema";
import {
    saveDoctorsOffline,
    getDoctorsOffline,
    getDoctorOffline,
} from "@/services/database/offlineRepository";
import { getIsOnline } from "@/store/network.store";
import { conditionalSync } from "@/services/sync/conditionalSync";

const getDoctorsResourceKey = (params: DoctorFilters) =>
    `doctors:${JSON.stringify(params)}`;

const syncDoctors = (params: DoctorFilters) =>
    conditionalSync({
        resourceKey: getDoctorsResourceKey(params),
        request: (config) => api.get<DoctorsResponse>("/doctors", {...config, params}),
        save: async (data) => {
            await saveDoctorsOffline(data.results ?? []);
        },
    });

const syncDoctor = (id: number) =>
    conditionalSync({
        resourceKey: `doctor:${id}`,
        request: (config) => api.get<DoctorResponse>(`/doctors/${id}`, config),
        save: async (data) => {
            if (data.results) await saveDoctorsOffline([data.results]);
        },
    });

export async function getDoctors(
    params: DoctorFilters,
): Promise<DoctorsResponse> {
    const cached = await getDoctorsOffline(params);
    if (cached?.results.length) {
        if (getIsOnline()) void syncDoctors(params).catch(() => undefined);
        return cached;
    }

    try {
        const syncResult = await syncDoctors(params);
        if (syncResult.kind === "updated") return syncResult.data;
        if (cached) return cached;
        throw new Error("لا توجد نسخة محلية من الأطباء");
    } catch (error) {
        const cached = await getDoctorsOffline(params);
        if (cached) {
            return cached;
        }
        throw error;
    }
}

export async function getOneDoctor(id: number) {
    const cached = await getDoctorOffline(id);
    if (cached) {
        if (getIsOnline()) void syncDoctor(id).catch(() => undefined);
        return cached;
    }

    try {
        const syncResult = await syncDoctor(id);
        if (syncResult.kind === "updated") return syncResult.data.results;
        throw new Error("لا توجد نسخة محلية من بيانات الطبيب");
    } catch (error) {
        const cached = await getDoctorOffline(id);
        if (cached) return cached;
        throw error;
    }
}

