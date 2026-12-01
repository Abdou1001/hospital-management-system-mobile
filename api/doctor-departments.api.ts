import api from "@/lib/axios";
import {
    DoctorDepartmentResponse,
    DoctorDepartmentsResponse,
} from "@/validation/doctor-departments/schemas/doctor-department.schema";
import {
    getDoctorsByDepartmentOffline,
    saveDoctorsOffline,
} from "@/services/database/offlineRepository";
import { getIsOnline } from "@/store/network.store";

/* ============================
   Types
============================ */


/* ============================
   Get All
============================ */

export async function getDoctorDepartments() {
    const {data} = await api.get<DoctorDepartmentsResponse>(
        "/doctor-departments",
    );

    return data;
}

/* ============================
   Get One
============================ */

export async function getOneDoctorDepartment(id: number) {
    const {data} = await api.get<DoctorDepartmentResponse>(
        `/doctor-departments/${id}`,
    );

    return data;
}


/* ============================
   Get Doctors By Department
============================ */

export async function getDoctorsByDepartment(departId: number) {
    if (!getIsOnline()) {
        const cached = await getDoctorsByDepartmentOffline(departId);
        if (cached && cached.length > 0) {
            return cached;
        }
    }

    try {
        const { data } = await api.get(`/doctor-departments/department/${departId}`);
        if (Array.isArray(data?.results) && data.results.length > 0) {
            saveDoctorsOffline(data.results).catch(() => {});
        }
        return data.results;
    } catch (error) {
        const cached = await getDoctorsByDepartmentOffline(departId);
        if (cached) return cached;
        throw error;
    }
}

/* ============================
   Get Departments By Doctor
============================ */

export async function getDepartmentsByDoctor(doctorId: number) {
    const {data} = await api.get(`/doctor-departments/doctor/${doctorId}`);

    return data;
}
