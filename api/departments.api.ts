import api from "@/lib/axios";
import {
    DepartmentResponse,
    DepartmentsResponse,
} from "@/validation/departments/schemas/department.schema";
import { DepartmentFilters } from "@/types/filter";
import {
    saveDepartmentsOffline,
    getDepartmentsOffline,
    getDepartmentOffline,
} from "@/services/database/offlineRepository";
import { getIsOnline } from "@/store/network.store";
import { conditionalSync } from "@/services/sync/conditionalSync";

const getDepartmentsResourceKey = (params?: DepartmentFilters) =>
    `departments:${JSON.stringify(params ?? {})}`;

const syncDepartments = (params?: DepartmentFilters) =>
    conditionalSync({
        resourceKey: getDepartmentsResourceKey(params),
        request: (config) => api.get<DepartmentsResponse>("/departments", {...config, params}),
        save: async (data) => {
            await saveDepartmentsOffline(data.results ?? []);
        },
    });

const syncDepartment = (id: number) =>
    conditionalSync({
        resourceKey: `department:${id}`,
        request: (config) => api.get<DepartmentResponse>(`/departments/${id}`, config),
        save: async (data) => {
            if (data.results) await saveDepartmentsOffline([data.results]);
        },
    });

/* -------------------- Get All Departments -------------------- */

export async function getDepartments(
    params?: DepartmentFilters,
    onUpdated?: (data: DepartmentsResponse) => void,
): Promise<DepartmentsResponse> {
    const cached = await getDepartmentsOffline(params);
    if (cached?.results.length) {
        if (getIsOnline()) {
            void syncDepartments(params).then((result) => {
                if (result.kind === "updated") onUpdated?.(result.data);
            }).catch(() => undefined);
        }
        return cached;
    }

    try {
        const syncResult = await syncDepartments(params);
        if (syncResult.kind === "updated") return syncResult.data;
        if (cached) return cached;
        throw new Error("لا توجد نسخة محلية من الأقسام");
    } catch (error) {
        const cached = await getDepartmentsOffline(params);
        if (cached) {
            return cached;
        }
        throw error;
    }
}

/* -------------------- Get One Department -------------------- */

export async function getOneDepartment(id: number) {
    const cached = await getDepartmentOffline(id);
    if (cached) {
        if (getIsOnline()) void syncDepartment(id).catch(() => undefined);
        return cached;
    }

    try {
        const syncResult = await syncDepartment(id);
        if (syncResult.kind === "updated") return syncResult.data.results;
        throw new Error("لا توجد نسخة محلية من بيانات القسم");
    } catch (error) {
        const cached = await getDepartmentOffline(id);
        if (cached) return cached;
        throw error;
    }
}



