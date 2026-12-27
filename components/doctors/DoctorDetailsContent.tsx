import CachedImage from "@/components/shared/CachedImage";
import {getDoctorFallbackImage, getDoctorImageSource} from "@/utils/doctorImage";
import { getDoctorFees } from "@/utils/fees";
import {getDoctorBookingState} from "@/utils/doctorBooking";
import {useDoctorSchedulesByDoctor} from "@/hooks/doctorSchedules/useDoctorSchedulesByDoctor";
import {useSemanticColors} from "@/constants/semantic-colors";
import { Doctor } from "@/validation/doctors/schemas/doctor.schema";
import { Ionicons } from "@expo/vector-icons";
import TimeRangeText from "@/components/shared/TimeRangeText";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {DoctorActionBar} from "./DoctorActionBar";

interface DoctorDetailsContentProps {
    doctor: Doctor;
    onBack?: () => void;
    actionLabel: string;
    actionDisabled?: boolean;
    onActionPress?: () => void;
    actionClassName?: string;
    insideTabs?: boolean;
    actionIcon?: React.ComponentProps<typeof Ionicons>["name"];
    actionTextClassName?: string;
    showAction?: boolean;
}

/** The shared, original doctor-details body used by patient and doctor views. */
export default function DoctorDetailsContent({
    doctor,
    onBack,
    actionLabel,
    actionDisabled = false,
    onActionPress,
    actionClassName = "bg-secondary",
    insideTabs = false,
    actionIcon,
    actionTextClassName = "text-secondary-foreground",
    showAction = true,
}: DoctorDetailsContentProps) {
    const colors = useSemanticColors();
    const hasEmbeddedSchedules = Boolean(doctor.doctor_schedule?.length);
    const {data: fallbackSchedulesData} = useDoctorSchedulesByDoctor(
        hasEmbeddedSchedules ? 0 : doctor.doctor_id,
    );
    const doctorSchedules = hasEmbeddedSchedules
        ? doctor.doctor_schedule
        : fallbackSchedulesData?.results || [];
    const { consultationFee, discountAmount, totalAmount } = getDoctorFees(doctor);
    const bookingState = getDoctorBookingState(doctor);
    const departments =
        doctor.doctor_department
            ?.map((dep: any) => dep.department?.depart_name)
            .filter(Boolean) || [];
    const imageSource = getDoctorImageSource(doctor);

    return (
        <SafeAreaView
            style={{flex: 1, backgroundColor: colors.background}}
            edges={insideTabs || showAction ? ["top", "left", "right"] : undefined}>
            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                <View className="p-5">
                    {onBack ? (
                        <View className="mb-4 flex-row items-center justify-between">
                            <Pressable
                                onPress={onBack}
                                hitSlop={{
                                    top: 10,
                                    bottom: 10,
                                    left: 10,
                                    right: 10,
                                }}
                                className="size-11 items-center justify-center rounded-2xl border border-border bg-card active:opacity-75">
                                <Ionicons
                                    name="chevron-back"
                                    size={22}
                                    color={colors.primary}
                                />
                            </Pressable>
                            <Text
                                className="font-sans-bold text-xl text-foreground">
                                تفاصيل الطبيب
                            </Text>
                            <View className="w-10" />
                        </View>
                    ) : null}

                    <View
                        className="overflow-hidden rounded-3xl border border-border bg-card p-4 shadow-sm">
                        <View className="flex-row-reverse items-center gap-4">
                            <View
                                className="h-32 w-28 overflow-hidden rounded-2xl bg-muted">
                                <CachedImage
                                    source={imageSource}
                                    fallbackSource={getDoctorFallbackImage(doctor)}
                                    contentFit="cover"
                                    className="size-full"
                                />
                            </View>
                            <View className="flex-1">
                                <Text
                                    className="text-right font-sans-bold text-xl text-foreground">
                                    {doctor.full_name}
                                </Text>
                                <View className="mt-1 flex-row-reverse items-center">
                                    <View
                                        className={`rounded-full px-2.5 py-0.5 ${!bookingState.supportsOnlineBooking ? "bg-error-muted" : bookingState.isPaused ? "bg-warning-muted" : "bg-secondary-muted"}`}>
                                        <Text
                                            className={`font-sans-semibold text-xs ${!bookingState.supportsOnlineBooking ? "text-error" : bookingState.isPaused ? "text-warning" : "text-secondary"}`}>
                                            {!bookingState.supportsOnlineBooking
                                                ? "غير متاح حالياً"
                                                : bookingState.isPaused
                                                  ? "الحجز متوقف مؤقتًا"
                                                  : "متاح للحجز"}
                                        </Text>
                                    </View>
                                </View>
                                <View className="mt-2.5 flex-row-reverse flex-wrap justify-start gap-1.5">
                                    {departments.length > 0 ? (
                                        departments.map(
                                            (
                                                depName: string,
                                                index: number,
                                            ) => (
                                                <View
                                                    key={`${depName}-${index}`}
                                                    className="rounded-full bg-primary-muted px-3 py-1">
                                                    <Text
                                                        className="text-right font-sans-semibold text-xs text-primary">
                                                        {depName}
                                                    </Text>
                                                </View>
                                            ),
                                        )
                                    ) : (
                                        <View
                                            className="self-end rounded-full bg-primary-muted px-3 py-1">
                                            <Text
                                                className="text-right font-sans-semibold text-xs text-primary">
                                                عام
                                            </Text>
                                        </View>
                                    )}
                                </View>
                                {doctor.years_exper ? (
                                    <View className="mt-3 flex-row flex-wrap items-center justify-end gap-1">
                                        <View className="flex-row-reverse items-center gap-1">
                                            <Ionicons
                                                name="school-outline"
                                                size={14}
                                                color={colors.primary}
                                            />
                                            <Text className="font-sans-medium text-xs text-muted-foreground">
                                                {doctor.education ||
                                                    "خبرة طبية"}
                                            </Text>
                                        </View>
                                        <Text className="text-xs text-muted-foreground">
                                            •
                                        </Text>
                                        <View className="flex-row-reverse items-center gap-1">
                                            <Ionicons
                                                name="time-outline"
                                                size={14}
                                                color={colors.primary}
                                            />
                                            <Text className="font-sans-medium text-xs text-muted-foreground">
                                                {doctor.years_exper} سنوات خبرة
                                            </Text>
                                        </View>
                                    </View>
                                ) : null}
                            </View>
                        </View>
                    </View>

                    <View
                        className="mt-4 rounded-3xl border border-border bg-card p-5">
                        <Text
                            className="text-right font-sans-bold text-base text-foreground">
                            نبذة عن الطبيب
                        </Text>
                        <Text className="mt-2 text-right font-sans-medium text-sm leading-6 text-muted-foreground">
                            {doctor.bio || "لا توجد نبذة متوفرة عن الطبيب."}
                        </Text>
                    </View>

                    {doctorSchedules.length ? (
                        <View
                            className="mt-4 rounded-3xl border border-border bg-card p-5">
                            <Text
                                className="mb-3 text-right font-sans-bold text-base text-foreground">
                                مواعيد الدوام
                            </Text>
                            <View className="gap-2.5">
                                {doctorSchedules.map(
                                    (schedule: any, index: number) => (
                                        <View
                                            key={schedule.schedule_id || index}
                                            className="flex-row-reverse items-center justify-between rounded-2xl bg-muted p-3">
                                            <View className="flex-row-reverse items-center gap-2">
                                                <Text className="font-sans-bold text-sm text-primary">
                                                    {schedule.day_of_week}
                                                </Text>
                                                <View className="rounded-full bg-secondary-muted px-2 py-1">
                                                    <Text className="font-sans-bold text-xs text-secondary">
                                                        {schedule.shift_type}
                                                    </Text>
                                                </View>
                                            </View>
                                            <View className="flex-row-reverse items-center gap-1">
                                                <Ionicons
                                                    name="time-outline"
                                                    size={15}
                                                    color={colors.primary}
                                                />
                                                <TimeRangeText
                                                    startTime={schedule.start_time}
                                                    endTime={schedule.end_time}
                                                    className="font-sans-semibold text-sm text-foreground"
                                                />
                                            </View>
                                        </View>
                                    ),
                                )}
                            </View>
                        </View>
                    ) : null}

                    <View className="mt-4 rounded-3xl border border-border bg-card p-5">
                        <Text className="mb-3 text-right font-sans-bold text-base text-foreground">
                            تفاصيل الرسوم
                        </Text>
                        <View className="gap-2">
                            <View className="flex-row-reverse justify-between">
                                <Text className="font-sans-medium text-sm text-muted-foreground">
                                    رسوم الكشفية:
                                </Text>
                                <Text className="font-sans-semibold text-sm text-foreground">
                                    {consultationFee} ر.ي
                                </Text>
                            </View>
                            {discountAmount > 0 ? (
                                <View className="flex-row-reverse justify-between">
                                    <Text className="font-sans-medium text-sm text-muted-foreground">
                                        الخصم:
                                    </Text>
                                    <Text className="font-sans-semibold text-sm text-success">
                                        -{discountAmount} ر.ي
                                    </Text>
                                </View>
                            ) : null}
                            <View className="mt-2 flex-row-reverse justify-between border-t border-border pt-2">
                                <Text className="font-sans-bold text-base text-success">
                                    الإجمالي:
                                </Text>
                                <Text className="font-sans-bold text-base text-success">
                                    {totalAmount} ر.ي
                                </Text>
                            </View>
                        </View>
                    </View>
                    {doctor.notes ? (
                        <View className="mt-4 rounded-3xl border border-border bg-card p-5">
                            <Text className="text-right font-sans-bold text-base text-foreground">
                                ملاحظات التواجد
                            </Text>
                            <View className="mt-2 flex-row-reverse items-start gap-2">
                                <Ionicons
                                    name="information-circle-outline"
                                    size={17}
                                    color={colors.mutedForeground}
                                />
                                <Text className="flex-1 text-right font-sans-medium text-sm text-muted-foreground">
                                    {doctor.notes}
                                </Text>
                            </View>
                        </View>
                    ) : null}
                </View>
            </ScrollView>
            {showAction ? <DoctorActionBar insideTabs={insideTabs}>
                <Pressable
                    accessibilityRole="button"
                    disabled={actionDisabled}
                    onPress={onActionPress}
                    className={`flex-row-reverse items-center justify-center gap-2 rounded-2xl py-3.5 shadow-md ${actionDisabled ? "bg-disabled" : actionClassName}`}>
                    {actionIcon ? (
                        <Ionicons name={actionIcon} size={20} color={actionDisabled ? colors.disabledForeground : colors.primaryForeground} />
                    ) : null}
                    <Text className={`font-sans-bold text-base ${actionTextClassName}`}>
                        {actionLabel}
                    </Text>
                </Pressable>
            </DoctorActionBar> : null}
        </SafeAreaView>
    );
}
