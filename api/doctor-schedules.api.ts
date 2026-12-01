import api from "@/lib/axios";
import {
    CreateDoctorSchedule,
    DoctorSchedule,
    UpdateDoctorSchedule,
} from "@/validation/doctor-schedules/schemas/doctor-schedule.schema";

import {DoctorScheduleFilters} from "@/types/filter";
import {
    getDoctorSchedulesByDoctorOffline,
    saveDoctorSchedulesOffline,
} from "@/services/database/offlineRepository";
import { getIsOnline } from "@/store/network.store";

/* ==========================================
    Get All
========================================== */
export const getDoctorSchedules = async (
    filters: DoctorScheduleFilters,
) => {
    const {data} = await api.get("/doctor-schedule", {
        params: filters,
    });

    return data;
};

/* ==========================================
    Get One
========================================== */
export const getDoctorSchedule = async (
    id: number,
) => {
    if (!getIsOnline()) {
        const cached = await getDoctorSchedulesByDoctorOffline(id);
        if (cached && cached.results.length > 0) {
            return cached;
        }
    }

    try {
        const {data} = await api.get(`/doctor-schedule/${id}`);
        if (Array.isArray(data?.results) && data.results.length > 0) {
            saveDoctorSchedulesOffline(id, data.results).catch(() => {});
        }
        return data;
    } catch (error) {
        const cached = await getDoctorSchedulesByDoctorOffline(id);
        if (cached) return cached;
        throw error;
    }
};


/* ==========================================
    Get Schedules By Doctor ID
========================================== */
export interface DoctorScheduleItem {
    schedule_id: number;
    day_of_week: string;
    shift_type: string;
    start_time: string;
    end_time: string;
    notes: string | null;
    doctor_id: number;
    status: string;
    max_patients: number;
}

export interface DoctorScheduleByDoctorResponse {
    status: string;
    message: string;
    results: DoctorScheduleItem[];
}

export const getDoctorSchedulesByDoctor = async (
    doctorId: number,
): Promise<DoctorScheduleByDoctorResponse> => {
    if (!getIsOnline()) {
        const cached = await getDoctorSchedulesByDoctorOffline(doctorId);
        if (cached && cached.results.length > 0) {
            return cached;
        }
    }

    try {
        const {data} = await api.get(`/doctor-schedule/${doctorId}`);
        if (Array.isArray(data?.results) && data.results.length > 0) {
            saveDoctorSchedulesOffline(doctorId, data.results).catch(() => {});
        }
        return data;
    } catch (error) {
        const cached = await getDoctorSchedulesByDoctorOffline(doctorId);
        if (cached) return cached;
        throw error;
    }
};


