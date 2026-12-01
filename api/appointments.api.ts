import api from "@/lib/axios";
import {AppointmentsResponse} from "@/validation/appointments/schemas/appointment.schema";
import {
    saveMyAppointmentsOffline,
    getMyAppointmentsOffline,
    saveReceptionAppointmentsOffline,
    getPendingAppointmentsOffline,
} from "@/services/database/offlineRepository";
import { useAuthStore } from "@/store/auth.store";
import { getIsOnline } from "@/store/network.store";

export interface AppointmentFilters {
    page?: number;
    limit?: number;
    keyword?: string;
    status?: string;
    patient_gender?: string;
    day_of_week?: string;
    appointment_date?: string;
    from_date?: string;
    to_date?: string;
    sort?: string;
}

export async function getAppointments(
    params: AppointmentFilters,
): Promise<AppointmentsResponse> {
    const user = useAuthStore.getState().user;
    if (!getIsOnline() && user?.user_id) {
        const cached = await getMyAppointmentsOffline(user.user_id, params);
        if (cached && cached.results.length > 0) {
            return cached;
        }
    }

    try {
        const {data} = await api.get("/appointments", {
            params,
        });
        if (Array.isArray(data?.results) && data.results.length > 0) {
            saveReceptionAppointmentsOffline(data.results).catch(() => {});
        }
        return data;
    } catch (error) {
        if (user?.user_id) {
            const cached = await getMyAppointmentsOffline(user.user_id, params);
            if (cached) return cached;
        }
        throw error;
    }
}

export async function getOneAppointment(
    id: number,
): Promise<AppointmentsResponse> {
    const {data} = await api.get(`/appointments/${id}`);

    return data;
}

export async function getMyAppointments(
    params?: AppointmentFilters,
): Promise<AppointmentsResponse> {
    const user = useAuthStore.getState().user;
    const userId = user?.user_id;

    if (!getIsOnline() && userId) {
        const cached = await getMyAppointmentsOffline(userId, params);
        if (cached && cached.results.length > 0) {
            return cached;
        }
    }

    try {
        const {data} = await api.get("/appointments/my-appointments", {
            params,
        });
        if (userId && Array.isArray(data?.results) && data.results.length > 0) {
            saveMyAppointmentsOffline(userId, data.results).catch(() => {});
        }
        return data;
    } catch (error) {
        if (userId) {
            const cached = await getMyAppointmentsOffline(userId, params);
            if (cached) return cached;
        }
        throw error;
    }
}

export interface CreateAppointmentPayload {
    patient_name: string;
    patient_phone: string;
    patient_age: number;
    patient_gender: string;
    appointment_date: string;
    schedule_id: number;
    notes?: string;
    payment_receipt?: {
        uri: string;
        name: string;
        type: string;
    };
}

export async function createAppointment(payload: CreateAppointmentPayload) {
    const formData = new FormData();
    formData.append("patient_name", payload.patient_name);
    formData.append("patient_phone", payload.patient_phone);
    formData.append("patient_age", String(payload.patient_age));
    formData.append("patient_gender", payload.patient_gender);
    formData.append("appointment_date", payload.appointment_date);
    formData.append("schedule_id", String(payload.schedule_id));

    if (payload.notes) {
        formData.append("notes", payload.notes);
    }

    if (payload.payment_receipt) {
        formData.append("payment_receipt", payload.payment_receipt as any);
    }

    const {data} = await api.post("/appointments", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });

    return data;
}

export interface PendingAppointmentsResponse {
    status: string;
    message: string;
    count: number;
    results: AppointmentsResponse["results"];
}

export async function getPendingAppointments(
    keyword?: string
): Promise<PendingAppointmentsResponse> {
    if (!getIsOnline()) {
        const cached = await getPendingAppointmentsOffline(keyword);
        if (cached && cached.results.length > 0) {
            return cached;
        }
    }

    try {
        const { data } = await api.get("/appointments/pending", {
            params: keyword ? { keyword } : undefined,
        });
        if (Array.isArray(data?.results) && data.results.length > 0) {
            saveReceptionAppointmentsOffline(data.results).catch(() => {});
        }
        return data;
    } catch (error) {
        const cached = await getPendingAppointmentsOffline(keyword);
        if (cached) return cached;
        throw error;
    }
}

export interface UpdateAppointmentStatusPayload {
    status: "approved" | "rejected";
    admin_notes?: string;
}

export async function updateAppointmentStatus(
    id: number,
    payload: UpdateAppointmentStatusPayload
) {
    const { data } = await api.patch(`/appointments/${id}/status`, payload);
    return data;
}

export async function cancelAppointment(id: number) {
    const { data } = await api.patch(`/appointments/${id}/cancel`);
    return data;
}

export interface UpdateAppointmentPayload {
    patient_name?: string;
    patient_phone?: string;
    patient_age?: number | string;
    patient_gender?: string;
    appointment_date?: string;
    schedule_id?: number;
    notes?: string;
    payment_receipt?: {
        uri: string;
        name: string;
        type: string;
    } | null;
}

export async function updateAppointment(
    id: number,
    payload: UpdateAppointmentPayload
) {
    const formData = new FormData();
    if (payload.patient_name) formData.append("patient_name", payload.patient_name);
    if (payload.patient_phone) formData.append("patient_phone", payload.patient_phone);
    if (payload.patient_age !== undefined && payload.patient_age !== null) {
        formData.append("patient_age", String(payload.patient_age));
    }
    if (payload.patient_gender) formData.append("patient_gender", payload.patient_gender);
    if (payload.appointment_date) formData.append("appointment_date", payload.appointment_date);
    if (payload.schedule_id !== undefined && payload.schedule_id !== null) {
        formData.append("schedule_id", String(payload.schedule_id));
    }
    if (payload.notes !== undefined && payload.notes !== null) {
        formData.append("notes", payload.notes);
    }
    if (payload.payment_receipt) {
        formData.append("payment_receipt", payload.payment_receipt as any);
    }

    const { data } = await api.put(`/appointments/${id}`, formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
    return data;
}
