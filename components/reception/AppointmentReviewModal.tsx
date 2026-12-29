import PaymentReceiptModal from "@/components/appointments/PaymentReceiptModal";
import CachedImage from "@/components/shared/CachedImage";
import TimeRangeText from "@/components/shared/TimeRangeText";
import ExpandableModal from "@/components/ui/ExpandableModal";
import {useSemanticColors} from "@/constants/semantic-colors";
import {getDoctorFallbackImage, getDoctorImageSource} from "@/utils/doctorImage";
import {useDoctorSchedule} from "@/hooks/doctorSchedules/useDoctorSchedule";
import {Appointment} from "@/validation/appointments/schemas/appointment.schema";
import {Ionicons} from "@expo/vector-icons";
import React, {useState} from "react";
import {
    ActivityIndicator,
    Pressable,
    Text,
    TextInput,
    View,
} from "react-native";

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

interface AppointmentReviewModalProps {
    visible: boolean;
    onClose: () => void;
    appointment: Appointment | null;
    onAccept: (adminNotes?: string) => void;
    onOpenReject: () => void;
    isSubmitting: boolean;
    feedback?: "approved" | null;
}

const AppointmentReviewModal: React.FC<AppointmentReviewModalProps> = ({
    visible,
    onClose,
    appointment,
    onAccept,
    onOpenReject,
    isSubmitting,
    feedback = null,
}) => {
    const colors = useSemanticColors();
    const [adminNotes, setAdminNotes] = useState("");
    const [isReceiptOpen, setIsReceiptOpen] = useState(false);

    const doctor_id = appointment?.doctor_schedule?.doctor_id || 0;

    const directSchedule = appointment?.doctor_schedule;
    const hasDirectSchedule = !!(
        directSchedule?.day_of_week || directSchedule?.shift_type
    );

    // Fetch schedule if not already present in appointment
    const {data: scheduleQueryData, isLoading: isScheduleLoading} =
        useDoctorSchedule(
            visible && !!appointment && !hasDirectSchedule && !!doctor_id
                ? doctor_id
                : 0,
        );

    if (!appointment) return null;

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

    // Display title e.g. "السبت - فترة صباحية"
    const scheduleTitle =
        dayOfWeek && shiftType
            ? `${dayOfWeek} - ${shiftType}`
            : dayOfWeek || shiftType || "";

    const hasScheduleTime = Boolean(
        activeSchedule?.start_time && activeSchedule?.end_time,
    );

    const doctor = appointment.doctor_schedule?.doctor;
    const doctorName = doctor?.full_name || "العيادات التخصصية";
    const doctorImage = getDoctorImageSource(doctor);

    const handleAccept = () => {
        onAccept(adminNotes.trim() ? adminNotes.trim() : undefined);
    };

    return (
        <>
            <ExpandableModal
                visible={visible}
                onClose={() => {
                    if (isReceiptOpen) {
                        setIsReceiptOpen(false);
                        return;
                    }
                    if (!isSubmitting && !feedback) onClose();
                }}
                title={feedback ? "تم تأكيد الحجز" : "مراجعة طلب الحجز"}
                subtitle={
                    feedback
                        ? `تم اعتماد الحجز رقم #${appointment.booking_number ?? 0} بنجاح`
                        : `حجز رقم #${appointment.booking_number ?? 0} - قيد المراجعة`
                }
                iconName={feedback ? "checkmark-circle-outline" : "clipboard-outline"}
                iconColor={feedback ? colors.success : colors.secondary}
                iconBgClass={feedback ? "bg-success-muted" : "bg-secondary-muted"}
                overlay={
                    appointment.payment_receipt ? (
                        <PaymentReceiptModal
                            appointment={appointment}
                            isReceiptOpen={isReceiptOpen}
                            setIsReceiptOpen={setIsReceiptOpen}
                            inModal
                        />
                    ) : null
                }>
                {feedback ? (
                    <View className="items-center px-6 py-12">
                        <View className="size-24 items-center justify-center rounded-full border-2 border-success/20 bg-success-muted">
                            <Ionicons name="checkmark-circle" size={56} color={colors.success} />
                        </View>
                        <Text className="mt-5 text-center font-sans-bold text-xl text-foreground">
                            تم قبول الحجز بنجاح
                        </Text>
                        <Text className="mt-2 text-center font-sans-medium text-sm leading-6 text-muted-foreground">
                            تم تأكيد الموعد وإشعار المريض. ستغلق النافذة تلقائياً.
                        </Text>
                    </View>
                ) : (
                <View className="p-4 space-y-4">
                    {/* بطاقة معلومات المريض */}
                    <View className="rounded-2xl border border-border bg-muted p-3.5">
                        <View className="flex-row-reverse items-center justify-between border-b border-border/60 pb-2 mb-2.5">
                            <View className="flex-row-reverse items-center gap-1.5">
                                <Ionicons
                                    name="person"
                                    size={15}
                                    color={colors.secondary}
                                />
                                <Text className="font-sans-bold text-xs text-foreground">
                                    بيانات المريض
                                </Text>
                            </View>
                            <Text className="font-sans-medium text-[11px] text-muted-foreground">
                                #{appointment.booking_number ?? 0}
                            </Text>
                        </View>

                        <View className="grid grid-cols-2 gap-2 text-right">
                            {/* الاسم */}
                            <View className="flex-row-reverse items-center justify-between py-1">
                                <Text className="font-sans-medium text-xs text-muted-foreground">
                                    الاسم:
                                </Text>
                                <Text className="font-sans-bold text-xs text-foreground">
                                    {appointment.patient_name}
                                </Text>
                            </View>

                            {/* رقم الهاتف */}
                            <View className="flex-row-reverse items-center justify-between py-1">
                                <Text className="font-sans-medium text-xs text-muted-foreground">
                                    الهاتف:
                                </Text>
                                <Text className="font-sans-bold text-sm text-secondary">
                                    {appointment.patient_phone}
                                </Text>
                            </View>

                            {/* العمر والجنس */}
                            <View className="flex-row-reverse items-center justify-between py-1">
                                <Text className="font-sans-medium text-xs text-muted-foreground">
                                    العمر / الجنس:
                                </Text>
                                <Text className="font-sans-bold text-sm text-foreground">
                                    {appointment.patient_age} سنة /{" "}
                                    {appointment.patient_gender}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* بطاقة تفاصيل الموعد والطبيب */}
                    <View className="mt-3 rounded-2xl border border-border bg-muted p-3.5">
                        <View className="flex-row-reverse items-center gap-1.5 border-b border-border/60 pb-2 mb-2.5">
                            <Ionicons
                                name="calendar"
                                size={15}
                                color={colors.primary}
                            />
                            <Text className="font-sans-bold text-xs text-foreground">
                                تفاصيل الموعد والعيادة
                            </Text>
                        </View>

                        <View className="flex-row-reverse items-center gap-3">
                            <CachedImage
                                source={doctorImage}
                                fallbackSource={getDoctorFallbackImage(doctor)}
                                contentFit="cover"
                                className="size-14 rounded-2xl"
                            />
                            <View className="flex-1 text-right">
                                <Text className="font-sans-bold text-sm text-right text-foreground">
                                    {doctorName}
                                </Text>

                                {/* دوام وشفت الحجز */}
                                {isScheduleLoading ? (
                                    <Text className="font-sans-medium text-xs text-muted-foreground text-right mt-1">
                                        جاري جلب بيانات الدوام...
                                    </Text>
                                ) : scheduleTitle ? (
                                    <View className="mt-1.5 flex-row-reverse items-center gap-1.5 flex-wrap">
                                        <View className="flex-row-reverse items-center gap-1 rounded-lg bg-secondary-muted px-2 py-0.5 border border-secondary/20">
                                            <Ionicons
                                                name="time-outline"
                                                size={13}
                                                color={colors.secondary}
                                            />
                                            <Text className="font-sans-bold text-xs text-secondary">
                                                {scheduleTitle}
                                            </Text>
                                            {hasScheduleTime ? (
                                                <>
                                                    <Text className="font-sans-medium text-[11px] text-secondary">(</Text>
                                                    <TimeRangeText
                                                        startTime={activeSchedule.start_time}
                                                        endTime={activeSchedule.end_time}
                                                        className="font-sans-medium text-[11px] text-secondary"
                                                    />
                                                    <Text className="font-sans-medium text-[11px] text-secondary">)</Text>
                                                </>
                                            ) : null}
                                        </View>
                                    </View>
                                ) : null}

                                {/* تاريخ الموعد تحت الدوام */}
                                <View className="mt-1 flex-row-reverse items-center gap-1.5">
                                    <Ionicons
                                        name="calendar-outline"
                                        size={13}
                                        color={colors.mutedForeground}
                                    />
                                    <Text className="font-sans-medium text-xs text-right text-muted-foreground">
                                        تاريخ الموعد:{" "}
                                        {appointment.appointment_date}
                                    </Text>
                                </View>
                            </View>
                        </View>

                        {/* ملاحظات الدوام إذا وجدت */}
                        {activeSchedule?.notes ? (
                            <View className="mt-2.5 pt-2 border-t border-border/50 flex-row-reverse items-center gap-1.5">
                                <Ionicons
                                    name="information-circle-outline"
                                    size={14}
                                    color={colors.warning}
                                />
                                <Text className="font-sans-medium text-xs text-right text-muted-foreground">
                                    ملاحظة الدوام: {activeSchedule.notes}
                                </Text>
                            </View>
                        ) : null}
                    </View>

                    {/* الرسوم وسند الدفع */}
                    <View className="mt-3 rounded-2xl border border-border bg-muted p-3.5">
                        <View className="flex-row-reverse items-center justify-between">
                            <Text className="font-sans-medium text-xs text-muted-foreground">
                                إجمالي المبلغ المطلوب:
                            </Text>
                            <Text className="font-sans-bold text-base text-success">
                                {appointment.total_amount}{" "}
                                ر.ي
                            </Text>
                        </View>

                        {appointment.payment_receipt ? (
                            <Pressable
                                onPress={() => setIsReceiptOpen(true)}
                                className="mt-2.5 flex-row-reverse items-center justify-center gap-2 rounded-xl border border-success/30 bg-success-muted py-2 active:opacity-80">
                                <Ionicons
                                    name="receipt-outline"
                                    size={15}
                                    color={colors.success}
                                />
                                <Text className="font-sans-bold text-xs text-success">
                                    معاينة سند الدفع المرفق
                                </Text>
                            </Pressable>
                        ) : (
                            <Text className="mt-1 text-right font-sans-medium text-[11px] text-muted-foreground">
                                الدفع عند الحضور (لا يوجد سند مرفق)
                            </Text>
                        )}
                    </View>

                    {/* ملاحظات المريض إن وجدت */}
                    {appointment.notes ? (
                        <View className="mt-3 rounded-2xl bg-warning-muted border border-warning/20 p-3">
                            <Text className="font-sans-bold text-xs text-warning text-right mb-1">
                                ملاحظات المريض:
                            </Text>
                            <Text className="font-sans-medium text-xs text-warning text-right leading-5">
                                {appointment.notes}
                            </Text>
                        </View>
                    ) : null}

                    {/* حقل ملاحظات إدارية اختيارية */}
                    <View className="mt-3">
                        <Text className="text-right font-sans-medium text-xs mb-1.5 text-foreground">
                            ملاحظة إدارية (اختيارية):
                        </Text>
                        <TextInput
                            value={adminNotes}
                            onChangeText={setAdminNotes}
                            placeholder="أضف ملاحظة للمريض أو السجل..."
                            placeholderTextColor={colors.mutedForeground}
                            textAlign="right"
                            style={{textAlign: "right"}}
                            className="w-full rounded-xl border border-border bg-input px-3 py-2 font-sans-medium text-xs text-foreground"
                        />
                    </View>

                    {/* أزرار الإجراء: قبول / رفض */}
                    <View className="mt-5 flex-row-reverse items-center gap-3">
                        {/* زر قبول الحجز */}
                        <Pressable
                            onPress={handleAccept}
                            disabled={isSubmitting}
                            className={`flex-1 flex-row items-center justify-center gap-2 rounded-2xl py-3.5 bg-secondary ${
                                isSubmitting
                                    ? "opacity-60"
                                    : "active:opacity-85 shadow-sm"
                            }`}>
                            {isSubmitting ? (
                                <ActivityIndicator
                                    size="small"
                                    color={colors.secondaryForeground}
                                />
                            ) : (
                                <>
                                    <Ionicons
                                        name="checkmark-circle"
                                        size={18}
                                        color={colors.secondaryForeground}
                                    />
                                    <Text className="font-sans-bold text-sm text-secondary-foreground">
                                        قبول الحجز
                                    </Text>
                                </>
                            )}
                        </Pressable>

                        {/* زر رفض الحجز */}
                        <Pressable
                            onPress={onOpenReject}
                            disabled={isSubmitting}
                            className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl py-3.5 border border-error/50 bg-error-muted active:opacity-80">
                            <Ionicons
                                name="close-circle"
                                size={18}
                                color={colors.error}
                            />
                            <Text className="font-sans-bold text-sm text-error">
                                رفض الحجز
                            </Text>
                        </Pressable>
                    </View>
                </View>
                )}
            </ExpandableModal>
        </>
    );
};

export default AppointmentReviewModal;
