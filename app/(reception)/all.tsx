import AppointmentsListScreen from "@/components/appointments/AppointmentsListScreen";
import AppointmentReviewModal from "@/components/reception/AppointmentReviewModal";
import RejectConfirmationModal from "@/components/reception/RejectConfirmationModal";
import {useSemanticColors} from "@/constants/semantic-colors";
import { useAppointments } from "@/hooks/appointments/useAppointments";
import { usePendingAppointments } from "@/hooks/appointments/usePendingAppointments";
import { Appointment } from "@/validation/appointments/schemas/appointment.schema";
import { Ionicons } from "@expo/vector-icons";
import {useCallback, useEffect, useRef, useState} from "react";
import { Pressable, Text } from "react-native";

export default function AllAppointmentsScreen() {
    const colors = useSemanticColors();
    const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
    const [isRejectOpen, setIsRejectOpen] = useState(false);
    const [statusFeedback, setStatusFeedback] = useState<"approved" | "rejected" | null>(null);
    const feedbackTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const { acceptAppointment, rejectAppointment, isSubmitting } = usePendingAppointments();

    useEffect(() => () => {
        if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
    }, []);

    const showStatusFeedback = useCallback((status: "approved" | "rejected") => {
        setStatusFeedback(status);
        if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
        feedbackTimeoutRef.current = setTimeout(() => {
            setStatusFeedback(null);
            setIsRejectOpen(false);
            setSelectedAppointment(null);
        }, 2000);
    }, []);

    return <AppointmentsListScreen useAppointmentsQuery={useAppointments} title="جميع الحجوزات" subtitle="سجل الحجوزات الكامل في المستشفى" onAppointmentPress={(appointment) => { if (appointment.status === "pending") setSelectedAppointment(appointment); }} renderActionArea={(appointment) => appointment.status === "pending" ? <Pressable onPress={() => setSelectedAppointment(appointment)} className="w-full flex-row-reverse items-center justify-center gap-2 rounded-2xl bg-primary py-2.5 active:opacity-85 shadow-xs"><Ionicons name="clipboard-outline" size={16} color={colors.primaryForeground} /><Text className="font-sans-bold text-xs text-primary-foreground">مراجعة هذا الطلب</Text></Pressable> : null}>
        <AppointmentReviewModal visible={!!selectedAppointment && !isRejectOpen} onClose={() => setSelectedAppointment(null)} appointment={selectedAppointment} onAccept={(notes) => { if (selectedAppointment) acceptAppointment(selectedAppointment.appointment_id, notes, () => showStatusFeedback("approved")); }} onOpenReject={() => setIsRejectOpen(true)} isSubmitting={isSubmitting} feedback={statusFeedback === "approved" ? statusFeedback : null} />
        <RejectConfirmationModal visible={isRejectOpen} onClose={() => setIsRejectOpen(false)} appointment={selectedAppointment} onConfirmReject={(notes) => { if (selectedAppointment) rejectAppointment(selectedAppointment.appointment_id, notes, () => showStatusFeedback("rejected")); }} isSubmitting={isSubmitting} feedback={statusFeedback === "rejected" ? statusFeedback : null} />
    </AppointmentsListScreen>;
}
