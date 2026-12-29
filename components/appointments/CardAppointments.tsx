import {DialogBody} from "@/components/ui/DialogBody";
import CachedImage from "@/components/shared/CachedImage";
import {getDoctorFallbackImage, getDoctorImageSource} from "@/utils/doctorImage";
import {useSemanticColors} from "@/constants/semantic-colors";
import {Appointment} from "@/validation/appointments/schemas/appointment.schema";
import {Ionicons} from "@expo/vector-icons";
import React, {useState} from "react";
import {
    ActivityIndicator,
    Modal,
    Pressable,
    Text,
    View,
} from "react-native";
import PaymentReceiptModal from "./PaymentReceiptModal";
import EditAppointmentModal from "./EditAppointmentModal";
import {useDoctorSchedule} from "@/hooks/doctorSchedules/useDoctorSchedule";
import {useCancelAppointment} from "@/hooks/appointments/useCancelAppointment";
import {useOnlineGuard} from "@/hooks/shared/useOnlineGuard";
import TimeRangeText from "@/components/shared/TimeRangeText";

function getDayNameFromDate(dateString?: string): string {
    if (!dateString) return "";
    try {
        const [year, month, day] = dateString.split("-").map(Number);
        if (!year || !month || !day) return "";
        const date = new Date(year, month - 1, day);
        const dayNames = [
            "الاحد",
            "الاثنين",
            "الثلاثاء",
            "الاربعاء",
            "الخميس",
            "الجمعة",
            "السبت",
        ];
        return dayNames[date.getDay()] || "";
    } catch {
        return "";
    }
}

export interface CardAppointmentsProps {
    appointment: Appointment;
    className?: string;
    actionArea?: React.ReactNode;
    onPress?: () => void;
    readOnly?: boolean;
}

const CardAppointments: React.FC<CardAppointmentsProps> = ({
    appointment,
    className = "",
    actionArea,
    onPress,
    readOnly = false,
}) => {
    const colors = useSemanticColors();
    const [isReceiptOpen, setIsReceiptOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [showCancelConfirm, setShowCancelConfirm] = useState(false);
    const { checkOnline } = useOnlineGuard();

    const cancelMutation = useCancelAppointment();

    const doctorId =
        appointment.doctor_schedule?.doctor_id ||
        appointment.doctor_id ||
        0;

    const directSchedule = appointment.doctor_schedule;
    const hasDirectSchedule = !!(
        directSchedule?.day_of_week || directSchedule?.shift_type
    );

    const { data: scheduleQueryData } = useDoctorSchedule(
        !hasDirectSchedule && !!doctorId ? doctorId : 0
    );

    const schedulesList: any[] = Array.isArray(scheduleQueryData?.results)
        ? scheduleQueryData.results
        : scheduleQueryData?.results
        ? [scheduleQueryData.results]
        : [];

    const targetScheduleId =
        appointment.schedule_id || appointment.doctor_schedule?.schedule_id;

    const activeSchedule = hasDirectSchedule
        ? directSchedule
        : schedulesList.find((s) => s.schedule_id === targetScheduleId) ||
          directSchedule ||
          null;

    const dayOfWeek =
        activeSchedule?.day_of_week ||
        getDayNameFromDate(appointment.appointment_date);

    const shiftType = activeSchedule?.shift_type;

    const scheduleTitle =
        dayOfWeek && shiftType
            ? `${dayOfWeek} - ${shiftType}`
            : dayOfWeek || shiftType || "";

    const hasScheduleTime = Boolean(
        activeSchedule?.start_time && activeSchedule?.end_time,
    );

    const handleConfirmCancel = () => {
        if (!checkOnline()) {
            setShowCancelConfirm(false);
            return;
        }
        cancelMutation.mutate(appointment.appointment_id, {
            onSuccess: () => {
                setShowCancelConfirm(false);
            },
        });
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "approved":
                return {
                    label: "مؤكد ومقبول",
                    icon: "checkmark-circle" as const,
                    bgClass: "bg-success-muted border-success/30",
                    textClass: "text-success",
                    iconColor: colors.success,
                };
            case "pending":
                return {
                    label: "قيد المراجعة",
                    icon: "time" as const,
                    bgClass: "bg-warning-muted border-warning/30",
                    textClass: "text-warning",
                    iconColor: colors.warning,
                };
            case "rejected":
                return {
                    label: "مرفوض",
                    icon: "close-circle" as const,
                    bgClass: "bg-error-muted border-error/30",
                    textClass: "text-error",
                    iconColor: colors.error,
                };
            case "cancelled":
                return {
                    label: "ملغي",
                    icon: "ban" as const,
                    bgClass: "bg-muted border-border",
                    textClass: "text-muted-foreground",
                    iconColor: colors.mutedForeground,
                };
            default:
                return {
                    label: status,
                    icon: "help-circle" as const,
                    bgClass: "bg-muted border-border",
                    textClass: "text-muted-foreground",
                    iconColor: colors.mutedForeground,
                };
        }
    };

    const statusInfo = getStatusBadge(appointment.status);
    const doctorName =
        appointment.doctor_schedule?.doctor?.full_name || "العيادات التخصصية";
    const doctor = appointment.doctor_schedule?.doctor;
    const doctorImage = getDoctorImageSource(doctor);

    return (
        <>
            <Pressable
                onPress={onPress}
                disabled={!onPress}
                className={`w-full overflow-hidden rounded-3xl border border-border bg-card p-4 shadow-sm mb-4 transition-all ${
                    onPress ? "active:scale-[0.99]" : ""
                } ${className}`}>
                {/* الجزء العلوي: صورة الطبيب / العيادة والمعلومات والحالة */}
                <View className="flex-row-reverse">
                    {/* صورة الطبيب */}
                    <View
                        className="h-28 w-24 overflow-hidden rounded-2xl bg-muted">
                        <CachedImage
                            source={doctorImage}
                            fallbackSource={getDoctorFallbackImage(doctor)}
                            contentFit="cover"
                            className="size-full"
                        />
                    </View>

                    {/* تفاصيل الموعد والطبيب */}
                    <View className="mr-3 flex-1">
                        {/* شارة الحالة وتاريخ الحجز */}
                        <View className="flex-row-reverse items-center justify-between">
                            <View
                                className={`flex-row-reverse items-center gap-1.5 rounded-full px-2.5 py-1 border ${statusInfo.bgClass}`}>
                                <Ionicons
                                    name={statusInfo.icon}
                                    size={13}
                                    color={statusInfo.iconColor}
                                />
                                <Text
                                    className={`font-sans-bold text-[11px] ${statusInfo.textClass}`}>
                                    {statusInfo.label}
                                </Text>
                            </View>

                            <Text
                            className="font-sans-medium text-xs text-muted-foreground">
                                #{appointment.booking_number ?? 0}
                            </Text>
                        </View>

                        {/* اسم الطبيب */}
                        <Text
                            numberOfLines={1}
                            className="mt-2 text-right text-base font-sans-bold text-foreground">
                            {doctorName}
                        </Text>

                        {/* شارة فترة الدوام والشفت */}
                        {scheduleTitle ? (
                            <View className="mt-1 flex-row-reverse items-center gap-1.5 flex-wrap">
                                <View className="flex-row-reverse items-center gap-1 rounded-md bg-secondary-muted px-2 py-0.5 border border-secondary/20">
                                    <Ionicons
                                        name="time-outline"
                                        size={12}
                                        color={colors.secondary}
                                    />
                                    <Text className="font-sans-bold text-[11px] text-secondary">
                                        {scheduleTitle}
                                    </Text>
                                    {hasScheduleTime ? (
                                        <>
                                            <Text className="font-sans-medium text-[10px] text-secondary">(</Text>
                                            <TimeRangeText
                                                startTime={activeSchedule.start_time}
                                                endTime={activeSchedule.end_time}
                                                className="font-sans-medium text-[10px] text-secondary"
                                            />
                                            <Text className="font-sans-medium text-[10px] text-secondary">)</Text>
                                        </>
                                    ) : null}
                                </View>
                            </View>
                        ) : null}

                        {/* تاريخ الموعد */}
                        <View className="mt-1 flex-row-reverse items-center gap-1.5">
                            <Ionicons
                                name="calendar-outline"
                                size={13}
                                color={colors.mutedForeground}
                            />
                            <Text className="font-sans-medium text-xs text-muted-foreground">
                                موعد الحجز: {appointment.appointment_date}
                            </Text>
                        </View>

                        {/* اسم المريض */}
                        <View className="mt-1 flex-row-reverse items-center gap-1.5">
                            <Ionicons
                                name="person-outline"
                                size={13}
                                color={colors.mutedForeground}
                            />
                            <Text numberOfLines={1} className="font-sans-medium text-xs mt-1 text-muted-foreground">
                                المريض: {appointment.patient_name}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* تفاصيل إضافية: الرسوم والملاحظات */}
                {!readOnly && <View className="mt-3.5 pt-3 border-t border-border">
                    <View className="flex-row-reverse items-center justify-between">
                        {/* الرسوم الإجمالية */}
                        <View className="flex-row-reverse items-center gap-1.5">
                            <Text className="font-sans-medium text-xs text-muted-foreground">
                                المبلغ الإجمالي:
                            </Text>
                            <Text className="font-sans-bold text-sm text-success">
                                {appointment.total_amount}{" "}
                                ر.ي
                            </Text>
                        </View>

                        {/* الهاتف */}
                        <View className="flex-row items-center gap-1">
                            <Ionicons
                                name="call-outline"
                                size={13}
                                color={colors.mutedForeground}
                            />
                            <Text className="font-sans-medium text-xs mt-1 text-muted-foreground">
                                {appointment.patient_phone}
                            </Text>
                        </View>
                    </View>

                    {/* ملاحظات الإدارة إن وجدت */}
                    {appointment.admin_notes ? (
                        <View className="mt-2.5 rounded-2xl bg-warning-muted border border-warning/20 p-2.5 flex-row-reverse items-start gap-2">
                            <Ionicons
                                name="alert-circle-outline"
                                size={16}
                                color={colors.warning}
                            />
                            <Text
                                className="flex-1 font-sans-medium text-xs text-warning py-0.5"
                                style={{textAlign: "right"}}>
                                ملاحظة الإدارة: {appointment.admin_notes}
                            </Text>
                        </View>
                    ) : null}

                    {/* ملاحظات المريض إن وجدت */}
                    {appointment.notes ? (
                        <View className="mt-2 rounded-2xl bg-muted p-2.5 flex-row-reverse items-start gap-2">
                            <Ionicons
                                name="document-text-outline"
                                size={15}
                                color={colors.mutedForeground}
                            />
                            <Text
                                className="flex-1 font-sans-medium text-xs text-muted-foreground p-0.5"
                                style={{textAlign: "right"}}>
                                {appointment.notes}
                            </Text>
                        </View>
                    ) : null}
                </View>}

                {/* أزرار الإجراءات */}
                {!readOnly && appointment.payment_receipt ? (
                    <View className="mt-3">
                        <Pressable
                            onPress={() => setIsReceiptOpen(true)}
                            className="w-full flex-row-reverse items-center justify-center gap-2 rounded-2xl border border-success/30 bg-success-muted py-2.5">
                            <Ionicons
                                name="receipt-outline"
                                size={16}
                                color={colors.success}
                            />
                            <Text className="font-sans-bold text-xs text-success">
                                عرض سند الدفع
                            </Text>
                        </Pressable>
                    </View>
                ) : null}

                {/* أزرار الإجراءات الخاصة بالحجز المعلق للمستخدم (تعديل وإلغاء) */}
                {!readOnly && appointment.status === "pending" && !actionArea ? (
                    <View className="mt-3 pt-3 border-t border-border flex-row-reverse items-center gap-2.5">
                        <Pressable
                            onPress={() => {
                                if (!checkOnline()) return;
                                setIsEditOpen(true);
                            }}
                            className="flex-1 flex-row-reverse items-center justify-center gap-1.5 rounded-2xl border border-primary/30 bg-primary-muted py-2.5 active:opacity-80">
                            <Ionicons
                                name="create-outline"
                                size={15}
                                color={colors.primary}
                            />
                            <Text className="font-sans-bold text-xs text-primary">
                                تعديل الحجز
                            </Text>
                        </Pressable>

                        <Pressable
                            onPress={() => {
                                if (!checkOnline()) return;
                                setShowCancelConfirm(true);
                            }}
                            disabled={cancelMutation.isPending}
                            className="flex-1 flex-row-reverse items-center justify-center gap-1.5 rounded-2xl border border-error/30 bg-error-muted py-2.5 active:opacity-80">
                            <Ionicons
                                name="close-circle-outline"
                                size={15}
                                color={colors.error}
                            />
                            <Text className="font-sans-bold text-xs text-error">
                                إلغاء الحجز
                            </Text>
                        </Pressable>
                    </View>
                ) : null}

                {/* أزرار الإجراءات الخاصة بـ Reception أو مخصصة */}
                {actionArea ? <View className="mt-3">{actionArea}</View> : null}
            </Pressable>

            {/* نافذة عرض سند الدفع (Receipt Modal) */}
            {!readOnly && appointment.payment_receipt ? (
                <PaymentReceiptModal
                    appointment={appointment}
                    isReceiptOpen={isReceiptOpen}
                    setIsReceiptOpen={setIsReceiptOpen}
                />
            ) : null}

            {/* نافذة تعديل الحجز للمستخدم */}
            {!readOnly && <EditAppointmentModal
                visible={isEditOpen}
                onClose={() => setIsEditOpen(false)}
                appointment={appointment}
            />}

            {/* مودال تأكيد إلغاء الحجز */}
            {!readOnly && <Modal
                visible={showCancelConfirm}
                transparent
                statusBarTranslucent
                navigationBarTranslucent
                animationType="fade"
                onRequestClose={() => setShowCancelConfirm(false)}>
                <DialogBody className="flex-1 bg-foreground/55 px-5">
                    <View className="w-full max-w-sm rounded-3xl border border-border bg-card p-5">
                        <View className="size-12 rounded-full bg-error-muted items-center justify-center self-center mb-3">
                            <Ionicons
                                name="warning-outline"
                                size={24}
                                color={colors.error}
                            />
                        </View>
                        <Text className="text-center font-sans-bold text-base text-foreground">
                            هل تريد إلغاء الحجز؟
                        </Text>
                        <Text className="mt-2 text-center font-sans-medium text-xs text-muted-foreground leading-6">
                            يمكنك حجز موعد آخر باستخدام سند الدفع نفسه، علمًا بأن
                            المستشفى لا تسترد المبالغ المدفوعة.
                        </Text>

                        <View className="mt-4 rounded-2xl border border-warning/25 bg-warning-muted p-3 flex-row-reverse items-start gap-2">
                            <Ionicons
                                name="receipt-outline"
                                size={18}
                                color={colors.warning}
                            />
                            <Text className="flex-1 font-sans-bold text-xs text-foreground leading-5" style={{textAlign: "right"}}>
                                احتفظ بسند الدفع، وأحضره معك عند حضور موعدك القادم. لن يتم قبول الحجز عند الحضور دون إبراز السند.
                            </Text>
                        </View>

                        <View className="mt-5 flex-row-reverse items-center gap-3">
                            <Pressable
                                onPress={handleConfirmCancel}
                                disabled={cancelMutation.isPending}
                                className="flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl bg-error py-3 active:opacity-80">
                                {cancelMutation.isPending ? (
                                    <ActivityIndicator
                                        size="small"
                                        color={colors.primaryForeground}
                                    />
                                ) : (
                                    <Text className="font-sans-bold text-xs text-primary-foreground">
                                        تأكيد الإلغاء
                                    </Text>
                                )}
                            </Pressable>
                            <Pressable
                                onPress={() => setShowCancelConfirm(false)}
                                disabled={cancelMutation.isPending}
                                className="flex-1 items-center justify-center rounded-2xl border border-border bg-muted py-3">
                                <Text className="font-sans-bold text-xs text-foreground">
                                    الاحتفاظ بالحجز
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                </DialogBody>
            </Modal>}
        </>
    );
};

export default CardAppointments;

