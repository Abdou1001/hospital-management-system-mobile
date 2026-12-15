import AppointmentsListScreen from "@/components/appointments/AppointmentsListScreen";
import {useDoctorAppointments} from "@/hooks/doctors/useDoctorDashboard";
import {useRouter} from "expo-router";

export default function DoctorAppointments() {
    const router = useRouter();
    return (
        <AppointmentsListScreen
            useAppointmentsQuery={useDoctorAppointments}
            headerTitle="نظام الطبيب"
            headerSubtitle="متابعة معلوماتك وحجوزاتك"
            headerBackAction={() => router.replace("/(tabs)")}
            title="جميع الحجوزات"
            subtitle="سجل حجوزاتك الكامل"
            readOnly
        />
    );
}
