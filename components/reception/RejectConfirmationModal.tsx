import React, { useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    Text,
    TextInput,
    View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import ExpandableModal from "@/components/ui/ExpandableModal";
import {useSemanticColors} from "@/constants/semantic-colors";
import { Appointment } from "@/validation/appointments/schemas/appointment.schema";

interface RejectConfirmationModalProps {
    visible: boolean;
    onClose: () => void;
    appointment: Appointment | null;
    onConfirmReject: (adminNotes: string) => void;
    isSubmitting: boolean;
    feedback?: "rejected" | null;
}

const RejectConfirmationModal: React.FC<RejectConfirmationModalProps> = ({
    visible,
    onClose,
    appointment,
    onConfirmReject,
    isSubmitting,
    feedback = null,
}) => {
    const colors = useSemanticColors();
    const [reason, setReason] = useState("");

    const handleConfirm = () => {
        onConfirmReject(reason.trim());
    };

    const handleClose = () => {
        if (!isSubmitting && !feedback) {
            setReason("");
            onClose();
        }
    };

    if (!appointment) return null;

    return (
        <ExpandableModal
            visible={visible}
            onClose={handleClose}
            title={feedback ? "تم رفض الحجز" : "تأكيد رفض الحجز"}
            subtitle={
                feedback
                    ? `تم تحديث الحجز رقم #${appointment.booking_number ?? 0} بنجاح`
                    : `حجز رقم #${appointment.booking_number ?? 0} - ${appointment.patient_name}`
            }
            iconName={feedback ? "checkmark-circle-outline" : "close-circle-outline"}
            iconColor={colors.error}
            iconBgClass="bg-error-muted">
            {feedback ? (
                <View className="items-center px-6 py-12">
                    <View className="size-24 items-center justify-center rounded-full border-2 border-error/20 bg-error-muted">
                        <Ionicons name="close-circle" size={56} color={colors.error} />
                    </View>
                    <Text className="mt-5 text-center font-sans-bold text-xl text-foreground">
                        تم رفض الحجز
                    </Text>
                    <Text className="mt-2 text-center font-sans-medium text-sm leading-6 text-muted-foreground">
                        تم تحديث الحالة وإشعار المريض. ستغلق النافذة تلقائياً.
                    </Text>
                </View>
            ) : (
            <View className="p-4 space-y-4">
                {/* تنبيه تحذيري */}
                <View className="rounded-2xl bg-error-muted border border-error/20 p-3.5 flex-row-reverse items-start gap-2.5">
                    <Ionicons
                        name="alert-circle"
                        size={20}
                        color={colors.error}
                        style={{ marginTop: 2 }}
                    />
                    <Text className="flex-1 font-sans-medium text-xs text-error text-right leading-5">
                        أنت على وشك رفض طلب الحجز. يرجى توضيح سبب الرفض ليتم إبلاغ المريض به.
                    </Text>
                </View>

                {/* حقل سبب الرفض */}
                <View className="mt-3">
                    <Text className="text-right font-sans-bold text-xs mb-2 text-foreground">
                        سبب الرفض / ملاحظة للمريض:
                    </Text>
                    <TextInput
                        value={reason}
                        onChangeText={setReason}
                        placeholder="اكتب سبب الرفض هنا (مثال: عدم توفر الطبيب في هذا اليوم، أو خطأ في سند الدفع)..."
                        placeholderTextColor={colors.mutedForeground}
                        multiline
                        numberOfLines={4}
                        textAlignVertical="top"
                        textAlign="right"
                        className="w-full rounded-2xl border border-border bg-input p-3.5 font-sans-medium text-sm text-foreground"
                        style={{ minHeight: 90, textAlign: "center"}}
                    />
                </View>

                {/* أزرار الإجراء */}
                <View className="mt-4 flex-row-reverse items-center gap-3">
                    {/* زر تأكيد الرفض */}
                    <Pressable
                        onPress={handleConfirm}
                        disabled={isSubmitting}
                        className={`flex-1 flex-row items-center justify-center gap-2 rounded-2xl py-3.5 bg-error ${
                            isSubmitting ? "opacity-60" : "active:opacity-80"
                        }`}>
                        {isSubmitting ? (
                            <ActivityIndicator size="small" color={colors.primaryForeground} />
                        ) : (
                            <>
                                <Ionicons
                                    name="close-circle"
                                    size={18}
                                    color={colors.primaryForeground}
                                />
                                <Text className="font-sans-bold text-sm text-primary-foreground">
                                    تأكيد الرفض
                                </Text>
                            </>
                        )}
                    </Pressable>

                    {/* زر إلغاء */}
                    <Pressable
                        onPress={handleClose}
                        disabled={isSubmitting}
                        className="px-5 py-3.5 rounded-2xl border border-border bg-card active:opacity-80">
                        <Text className="font-sans-medium text-sm text-foreground">
                            إلغاء
                        </Text>
                    </Pressable>
                </View>
            </View>
            )}
        </ExpandableModal>
    );
};

export default RejectConfirmationModal;
