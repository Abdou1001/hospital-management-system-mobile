import React, { useEffect, useMemo } from "react";
import {
    ActivityIndicator,
    Keyboard,
    Pressable,
    Text,
    View,
} from "react-native";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Ionicons } from "@expo/vector-icons";
import ExpandableModal from "@/components/ui/ExpandableModal";
import PatientInfoForm from "@/components/appointments/booking/PatientInfoForm";
import { useSemanticColors } from "@/constants/semantic-colors";
import { useThemeStore } from "@/store/theme.store";
import { Appointment } from "@/validation/appointments/schemas/appointment.schema";
import { useDoctorSchedulesByDoctor } from "@/hooks/doctorSchedules/useDoctorSchedulesByDoctor";
import { useUpdateAppointment } from "@/hooks/appointments/useUpdateAppointment";
import { useOnlineGuard } from "@/hooks/shared/useOnlineGuard";
import { useNetworkStore } from "@/store/network.store";
import { StyledImage } from "@/components/shared/AppImage";

const editFormSchema = z.object({
    patient_name: z
        .string()
        .trim()
        .min(1, "يرجى إدخال اسم المريض الكامل")
        .min(3, "اسم المريض يجب أن يتكون من 3 أحرف على الأقل"),
    patient_phone: z
        .string()
        .trim()
        .min(1, "يرجى إدخال رقم هاتف المريض")
        .min(9, "يرجى إدخال رقم هاتف صحيح (9 أرقام على الأقل)"),
    patient_age: z
        .string()
        .trim()
        .min(1, "يرجى إدخال عمر المريض")
        .refine(
            (value) =>
                Number.isInteger(Number(value)) &&
                Number(value) > 0 &&
                Number(value) <= 120,
            { message: "يرجى إدخال عمر صحيح بين 1 و 120" },
        ),
    patient_gender: z.enum(["ذكر", "أنثى"], {
        error: "يرجى اختيار جنس المريض",
    }),
});

type EditFormValues = z.infer<typeof editFormSchema>;

type AppointmentWithOptionalDepartment = Appointment & {
    department_name?: string | null;
    department?: { depart_name?: string | null } | null;
};

type ReadOnlyRowProps = {
    icon: React.ComponentProps<typeof Ionicons>["name"];
    label: string;
    value: string;
};

const ReadOnlyRow = ({ icon, label, value }: ReadOnlyRowProps) => (
    <View className="flex-row-reverse items-center gap-3 border-b border-border py-3 last:border-b-0">
        <Ionicons name={icon} size={18} color="#64748B" />
        <View className="flex-1 items-end">
            <Text className="font-sans-medium text-xs text-muted-foreground">
                {label}
            </Text>
            <Text className="mt-1 text-right font-sans-semibold text-sm text-foreground">
                {value}
            </Text>
        </View>
        <Ionicons name="lock-closed-outline" size={14} color="#94A3B8" />
    </View>
);

interface EditAppointmentModalProps {
    visible: boolean;
    onClose: () => void;
    appointment: Appointment | null;
}

export const EditAppointmentModal: React.FC<EditAppointmentModalProps> = ({
    visible,
    onClose,
    appointment,
}) => {
    const { isDark } = useThemeStore();
    const colors = useSemanticColors();
    const { checkOnline } = useOnlineGuard();
    const isOnline = useNetworkStore((state) => state.isOnline);
    const updateMutation = useUpdateAppointment();

    const doctorId =
        appointment?.doctor_id || appointment?.doctor_schedule?.doctor_id || 0;

    const { data: schedulesData } = useDoctorSchedulesByDoctor(
        visible && !!appointment ? doctorId : 0,
    );

    const schedules = useMemo(
        () => schedulesData?.results ?? [],
        [schedulesData?.results],
    );

    const currentSchedule = useMemo(() => {
        if (!appointment) return null;

        return (
            schedules.find(
                (schedule) => schedule.schedule_id === appointment.schedule_id,
            ) ?? appointment.doctor_schedule
        );
    }, [appointment, schedules]);

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<EditFormValues>({
        resolver: zodResolver(editFormSchema),
        defaultValues: {
            patient_name: "",
            patient_phone: "",
            patient_age: "",
            patient_gender: "ذكر",
        },
    });

    useEffect(() => {
        if (appointment && visible) {
            reset({
                patient_name: appointment.patient_name || "",
                patient_phone: appointment.patient_phone || "",
                patient_age:
                    appointment.patient_age !== null &&
                    appointment.patient_age !== undefined
                        ? String(appointment.patient_age)
                        : "",
                patient_gender:
                    (appointment.patient_gender as "ذكر" | "أنثى") || "ذكر",
            });
        }
    }, [appointment, visible, reset]);

    const onSubmit = (data: EditFormValues) => {
        if (!appointment || !checkOnline()) return;

        Keyboard.dismiss();

        updateMutation.mutate(
            {
                id: appointment.appointment_id,
                payload: {
                    patient_name: data.patient_name,
                    patient_phone: data.patient_phone,
                    patient_age: Number(data.patient_age),
                    patient_gender: data.patient_gender,
                },
            },
            { onSuccess: onClose },
        );
    };

    if (!appointment) return null;

    const appointmentDetails = appointment as AppointmentWithOptionalDepartment;
    const doctorName =
        appointment.doctor_schedule?.doctor?.full_name || "غير محدد";
    const scheduleName = [
        currentSchedule?.day_of_week,
        currentSchedule?.shift_type,
    ]
        .filter(Boolean)
        .join(" - ");
    const scheduleTime = [
        currentSchedule?.start_time,
        currentSchedule?.end_time,
    ]
        .filter(Boolean)
        .join(" - ");
    const departmentName =
        appointmentDetails.department_name ||
        appointmentDetails.department?.depart_name ||
        "غير متوفر ضمن بيانات الحجز";

    return (
        <ExpandableModal
            visible={visible}
            onClose={() => {
                if (!updateMutation.isPending) onClose();
            }}
            title="تعديل بيانات الحجز"
            subtitle={`طلب حجز رقم #${appointment.booking_number ?? 0}`}
            iconName="create-outline"
            iconColor={colors.primary}
            iconBgClass="bg-primary-muted">
            <View className="p-4 space-y-4">
                <View className="flex-row-reverse items-center gap-2 rounded-2xl border border-info/20 bg-info-muted p-3 mb-2">
                    <Ionicons name="information-circle" size={20} color={colors.info} />
                    <Text className="flex-1 text-right font-sans-medium text-xs leading-5 text-info">
                        يمكنك تعديل الاسم ورقم الهاتف والعمر والجنس فقط. بقية بيانات الحجز وسند الدفع للعرض فقط.
                    </Text>
                </View>

                <PatientInfoForm
                    control={control as any}
                    errors={errors as any}
                    isDark={isDark}
                />

                <View className="mt-2 rounded-2xl border border-border bg-muted px-4">
                    <View className="flex-row-reverse items-center gap-2 border-b border-border py-3">
                        <Ionicons
                            name="lock-closed-outline"
                            size={18}
                            color={colors.mutedForeground}
                        />
                        <Text className="font-sans-bold text-sm text-foreground">
                            بيانات الحجز (للعرض فقط)
                        </Text>
                    </View>

                    <ReadOnlyRow
                        icon="medical-outline"
                        label="الطبيب"
                        value={doctorName}
                    />
                    <ReadOnlyRow
                        icon="calendar-outline"
                        label="تاريخ الحجز"
                        value={appointment.appointment_date || "غير محدد"}
                    />
                    <ReadOnlyRow
                        icon="time-outline"
                        label="الدوام / الفترة الزمنية"
                        value={
                            [scheduleName, scheduleTime]
                                .filter(Boolean)
                                .join(" | ") || "غير متوفر"
                        }
                    />
                    <ReadOnlyRow
                        icon="business-outline"
                        label="القسم الطبي"
                        value={departmentName}
                    />
                </View>

                <View className="mt-2 rounded-2xl border border-border bg-muted p-4">
                    <View className="mb-3 flex-row-reverse items-center gap-2">
                        <Ionicons
                            name="receipt-outline"
                            size={18}
                            color={colors.mutedForeground}
                        />
                        <Text className="font-sans-bold text-sm text-foreground">
                            سند الدفع المرفق (للعرض فقط)
                        </Text>
                    </View>

                    {appointment.payment_receipt ? (
                        <View className="flex-row-reverse items-center gap-3 rounded-xl border border-border bg-card p-3">
                            {visible && isOnline ? (
                                <StyledImage
                                    source={{ uri: appointment.payment_receipt }}
                                    className="size-16 rounded-xl"
                                    cachePolicy="none"
                                    contentFit="cover"
                                    transition={0}
                                    recyclingKey={appointment.payment_receipt}
                                />
                            ) : (
                                <View className="size-16 items-center justify-center rounded-xl bg-muted">
                                    <Ionicons
                                        name="image-outline"
                                        size={24}
                                        color={colors.mutedForeground}
                                    />
                                </View>
                            )}
                            <Text className="flex-1 text-right font-sans-medium text-xs leading-5 text-muted-foreground">
                                السند الحالي محفوظ ولا يمكن حذفه أو استبداله من هذه الشاشة.
                            </Text>
                        </View>
                    ) : (
                        <Text className="text-right font-sans-medium text-xs text-muted-foreground">
                            لا يوجد سند دفع مرفق لهذا الحجز.
                        </Text>
                    )}
                </View>

                <View className="mt-6 flex-row-reverse items-center gap-3">
                    <Pressable
                        onPress={handleSubmit(onSubmit)}
                        disabled={updateMutation.isPending}
                        className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 shadow-sm active:opacity-80">
                        {updateMutation.isPending ? (
                            <ActivityIndicator
                                size="small"
                                color={colors.primaryForeground}
                            />
                        ) : (
                            <>
                                <Ionicons
                                    name="checkmark-done"
                                    size={18}
                                    color={colors.primaryForeground}
                                />
                                <Text className="font-sans-bold text-sm text-primary-foreground">
                                    حفظ التعديلات
                                </Text>
                            </>
                        )}
                    </Pressable>

                    <Pressable
                        onPress={onClose}
                        disabled={updateMutation.isPending}
                        className="rounded-2xl border border-border bg-muted px-5 py-3.5">
                        <Text className="font-sans-bold text-sm text-foreground">
                            إلغاء
                        </Text>
                    </Pressable>
                </View>
            </View>
        </ExpandableModal>
    );
};

export default EditAppointmentModal;
