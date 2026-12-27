import {DoctorScheduleItem} from "@/api/doctor-schedules.api";
import {useSemanticColors} from "@/constants/semantic-colors";
import {BookingAppointmentFormValues} from "@/validation/appointments/schemas/booking-appointment.schema";
import {Ionicons} from "@expo/vector-icons";
import React, {memo, useState} from "react";
import {Control, useWatch} from "react-hook-form";
import {Pressable, Text, View} from "react-native";
import SkeletonWrapper from "@/components/skeletons/SkeletonWrapper";
import TimeRangeText from "@/components/shared/TimeRangeText";

interface SchedulePickerProps {
    schedules: DoctorScheduleItem[];
    isLoading: boolean;
    control: Control<BookingAppointmentFormValues>;
    onSelectSchedule: (id: number) => void;
    errorMessage?: string;
    isDark?: boolean;
}

const SchedulePicker: React.FC<SchedulePickerProps> = ({
    schedules,
    isLoading,
    control,
    onSelectSchedule,
    errorMessage,
}) => {
    const colors = useSemanticColors();
    const [showDropdown, setShowDropdown] = useState(false);
    const selectedScheduleId = useWatch({
        control,
        name: "schedule_id",
    });

    const selectedSchedule = schedules.find(
        (s) => s.schedule_id === selectedScheduleId,
    );

    return (
        <View className="mt-5">
            <Text
                className="mb-2 font-sans-bold text-sm text-foreground"
                style={{textAlign: "right"}}>
                اختر موعد الدوام
            </Text>

            {isLoading ? (
                <SkeletonWrapper>
                    <View className="h-14 w-full rounded-2xl bg-muted" />
                </SkeletonWrapper>
            ) : (
                <>
                    <Pressable
                        onPress={() => setShowDropdown((prev) => !prev)}
                        className={`h-14 w-full flex-row-reverse items-center justify-between rounded-2xl border px-4 ${
                            errorMessage
                                ? "border-error bg-error-muted/20"
                                : "border-border bg-input"
                        }`}>
                        <Text
                            className={`font-sans-medium text-base ${
                                selectedSchedule
                                    ? "text-foreground"
                                    : "text-muted-foreground"
                            }`}>
                            {selectedSchedule ? (
                                <>
                                    {selectedSchedule.day_of_week} -{" "}
                                    <Text className="font-sans-bold text-secondary">
                                        {selectedSchedule.shift_type}
                                    </Text>{" ("}
                                    <TimeRangeText
                                        startTime={selectedSchedule.start_time}
                                        endTime={selectedSchedule.end_time}
                                        className="font-sans-medium text-base text-foreground"
                                    />
                                    {")"}
                                </>
                            ) : "اختر موعد الدوام"}
                        </Text>
                        <Ionicons
                            name={showDropdown ? "chevron-up" : "chevron-down"}
                            size={20}
                            color={colors.mutedForeground}
                        />
                    </Pressable>

                    {errorMessage ? (
                        <Text
                            className="mt-1 font-sans-medium text-xs text-error"
                            style={{textAlign: "right"}}>
                            {errorMessage}
                        </Text>
                    ) : null}

                    {/* قائمة الدوامات */}
                    {showDropdown && schedules.length > 0 && (
                        <View className="mt-2 overflow-hidden rounded-2xl border border-border bg-card">
                            {schedules
                                .filter((s) => s.status === "active")
                                .map((sched, idx, arr) => {
                                    const isSelected =
                                        selectedScheduleId ===
                                        sched.schedule_id;
                                    const isLast = idx === arr.length - 1;
                                    return (
                                        <Pressable
                                            key={sched.schedule_id || idx}
                                            onPress={() => {
                                                onSelectSchedule(
                                                    sched.schedule_id,
                                                );
                                                setShowDropdown(false);
                                            }}
                                            className={`flex-row-reverse items-center justify-between p-4 ${
                                                isSelected ? "bg-primary-muted" : ""
                                            } ${!isLast ? "border-b border-border" : ""}`}>
                                            <View className="flex-1 flex-row-reverse items-center gap-2">
                                                <Ionicons
                                                    name="calendar-outline"
                                                    size={18}
                                                    color={
                                                        isSelected
                                                            ? colors.primary
                                                            : colors.mutedForeground
                                                    }
                                                />
                                                <View className="flex-1">
                                                    <Text
                                                        className={`font-sans-bold text-sm ${
                                                            isSelected
                                                                ? "text-primary"
                                                                : "text-foreground"
                                                        }`}
                                                        style={{
                                                            textAlign: "right",
                                                        }}>
                                                        {sched.day_of_week} -{" "}
                                                        <Text className="font-sans-bold text-secondary">
                                                            {sched.shift_type}
                                                        </Text>
                                                    </Text>
                                                    <TimeRangeText
                                                        startTime={sched.start_time}
                                                        endTime={sched.end_time}
                                                        className="mt-1 font-sans-medium text-xs text-muted-foreground"
                                                        style={{
                                                            textAlign: "right",
                                                        }}>
                                                    </TimeRangeText>
                                                    <Text className="text-xs"> ⏱️</Text>

                                                    {sched.notes ? (
                                                        <Text
                                                            className="font-sans-medium text-xs text-muted-foreground"
                                                            style={{
                                                                textAlign:
                                                                    "right",
                                                            }}>
                                                            {" "}
                                                            • {sched.notes}
                                                        </Text>
                                                    ) : null}
                                                </View>
                                            </View>
                                            {isSelected && (
                                                <Ionicons
                                                    name="checkmark-circle"
                                                    size={22}
                                                    color={colors.primary}
                                                />
                                            )}
                                        </Pressable>
                                    );
                                })}
                        </View>
                    )}

                    {showDropdown &&
                        schedules.filter((s) => s.status === "active")
                            .length === 0 && (
                            <View className="mt-2 items-center rounded-2xl border border-border bg-card p-4">
                                <Text className="font-sans-medium text-sm text-muted-foreground">
                                    لا توجد دوامات متاحة حالياً
                                </Text>
                            </View>
                        )}
                </>
            )}
        </View>
    );
};

export default memo(SchedulePicker);
