import React, { memo } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppointmentAvailability } from "@/api/appointments.api";
import { useSemanticColors } from "@/constants/semantic-colors";

interface AvailabilityStatusCardProps {
    scheduleId?: number;
    appointmentDate?: string;
    availability?: AppointmentAvailability;
    isLoading: boolean;
    isError: boolean;
    onRetry: () => void;
}

const AvailabilityStatusCard: React.FC<AvailabilityStatusCardProps> = ({
    scheduleId,
    appointmentDate,
    availability,
    isLoading,
    isError,
    onRetry,
}) => {
    const colors = useSemanticColors();

    // لا تظهر خانة المقاعد إلا بعد اكتمال اختيار الدوام والتاريخ
    if (!scheduleId || !appointmentDate?.trim()) {
        return null;
    }

    if (isLoading) {
        return (
            <View className="mt-4 flex-row-reverse items-center gap-2.5 rounded-2xl border border-border bg-muted px-4 py-3.5">
                <ActivityIndicator size="small" color={colors.primary} />
                <Text className="flex-1 text-right font-sans-medium text-xs text-muted-foreground">
                    جاري التحقق من المقاعد المتاحة...
                </Text>
            </View>
        );
    }

    if (isError || !availability) {
        return (
            <View className="mt-4 flex-row-reverse items-center justify-between gap-3 rounded-2xl border border-error/30 bg-error-muted px-4 py-3">
                <View className="flex-1 flex-row-reverse items-center gap-2">
                    <Ionicons
                        name="alert-circle-outline"
                        size={18}
                        color={colors.error}
                    />
                    <Text className="flex-1 text-right font-sans-medium text-xs text-error">
                        تعذر جلب المقاعد المتاحة، يرجى المحاولة مرة أخرى
                    </Text>
                </View>
                <Pressable
                    onPress={onRetry}
                    className="rounded-xl bg-error px-3 py-1.5 active:opacity-80">
                    <Text className="font-sans-bold text-[11px] text-white">
                        إعادة المحاولة
                    </Text>
                </Pressable>
            </View>
        );
    }

    const isFull = availability.is_full || availability.available_seats <= 0;

    if (isFull) {
        return (
            <View className="mt-4 flex-row-reverse items-center gap-2.5 rounded-2xl border border-error/30 bg-error-muted px-4 py-3.5">
                <Ionicons
                    name="close-circle-outline"
                    size={18}
                    color={colors.error}
                />
                <Text className="flex-1 text-right font-sans-bold text-xs text-error">
                    عذراً، اكتمل عدد الحجوزات لهذه الفترة.
                </Text>
            </View>
        );
    }

    return (
        <View className="mt-4 flex-row-reverse items-center justify-between gap-2.5 rounded-2xl border border-primary/30 bg-primary-muted px-4 py-3">
            <View className="flex-row-reverse items-center gap-2.5">
                <Ionicons
                    name="people-outline"
                    size={20}
                    color={colors.primary}
                />
                <Text className="text-right font-sans-bold text-sm text-primary">
                    المقاعد المتاحة
                </Text>
            </View>
            <View className="min-w-10 items-center justify-center rounded-xl bg-primary px-3 py-1">
                <Text className="font-sans-bold text-xl text-primary-foreground">
                    {availability.available_seats}
                </Text>
            </View>
        </View>
    );
};

export default memo(AvailabilityStatusCard);
