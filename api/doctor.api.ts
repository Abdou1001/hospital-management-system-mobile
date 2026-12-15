import api from "@/lib/axios";
import { DoctorFilters } from "@/types/filter";
import {
    DoctorResponse,
    DoctorsResponse,
    Doctor,
} from "@/validation/doctors/schemas/doctor.schema";
import {
    saveDoctorsOffline,
    getDoctorsOffline,
    getDoctorOffline,
} from "@/services/database/offlineRepository";
import { getIsOnline } from "@/store/network.store";
import { conditionalSync } from "@/services/sync/conditionalSync";
import { AppointmentFilters } from "@/api/appointments.api";
import { AppointmentsResponse } from "@/validation/appointments/schemas/appointment.schema";

export async function getMyDoctorProfile(): Promise<Doctor> {
    const { data } = await api.get<DoctorResponse>("/doctors/me");
    return data.results;
}

export async function getMyDoctorAppointments(params: AppointmentFilters): Promise<AppointmentsResponse> {
    const { data } = await api.get<AppointmentsResponse>("/doctors/me/appointments", { params });
    return data;
}

export interface ChangeMyDoctorBookingPayload {
    booking_reopen_date?: string;
}

export interface ChangeMyDoctorBookingResponse {
    status: string;
    message: string;
    cancelled_appointments_count?: number;
    data?: { cancelled_appointments_count?: number };
}

/** Online-only: the backend derives the doctor from the active session. */
export async function changeMyDoctorBooking(payload: ChangeMyDoctorBookingPayload = {}): Promise<ChangeMyDoctorBookingResponse> {
    const {data} = await api.patch<ChangeMyDoctorBookingResponse>("/doctors/me/booking", payload);
    return data;
}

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
    if (getIsOnline()) {
        try {
            const syncResult = await syncDoctors(params);
            if (syncResult.kind === "updated") return syncResult.data;
            if (cached) return cached;
        } catch {
            if (cached) return cached;
        }
    } else if (cached?.results.length) return cached;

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
    if (getIsOnline()) {
        try {
            const syncResult = await syncDoctor(id);
            if (syncResult.kind === "updated") return syncResult.data.results;
            if (cached) return cached;
        } catch {
            if (cached) return cached;
        }
    } else if (cached) return cached;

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

