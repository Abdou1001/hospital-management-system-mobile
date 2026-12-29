import {DoctorScheduleItem} from "@/api/doctor-schedules.api";
import {useSemanticColors} from "@/constants/semantic-colors";
import {BookingAppointmentFormValues} from "@/validation/appointments/schemas/booking-appointment.schema";
import {Ionicons} from "@expo/vector-icons";
import React, {memo, useCallback, useEffect, useMemo, useState} from "react";
import {Control, useWatch} from "react-hook-form";
import {Pressable, Text, View} from "react-native";
import {
    addLocalDays,
    getBookingDateRange,
    isBookingDateAvailable,
    useAdenToday,
} from "@/utils/bookingDates";

// ============================
// أسماء الأيام العربية المختصرة
// ============================
const DAYS_AR_SHORT = ["ح", "ن", "ث", "ر", "خ", "ج", "س"];
const MONTHS_AR = [
    "يناير",
    "فبراير",
    "مارس",
    "أبريل",
    "مايو",
    "يونيو",
    "يوليو",
    "أغسطس",
    "سبتمبر",
    "أكتوبر",
    "نوفمبر",
    "ديسمبر",
];

interface AppointmentCalendarProps {
    schedules: DoctorScheduleItem[];
    control: Control<BookingAppointmentFormValues>;
    onSelectDate: (date: string) => void;
    errorMessage?: string;
    isDark?: boolean;
    isDoctorAvailable?: boolean;
}

const AppointmentCalendar: React.FC<AppointmentCalendarProps> = ({
    schedules,
    control,
    onSelectDate,
    errorMessage,
    isDoctorAvailable = true,
}) => {
    const colors = useSemanticColors();
    const today = useAdenToday();
    const {startDate, endDate} = useMemo(
        () => getBookingDateRange(today),
        [today],
    );
    const selectedScheduleId = useWatch({
        control,
        name: "schedule_id",
    });

    const appointmentDate = useWatch({
        control,
        name: "appointment_date",
    });

    const selectedSchedule = useMemo(() => {
        if (!selectedScheduleId) return null;
        return (
            schedules.find((s) => s.schedule_id === selectedScheduleId) ?? null
        );
    }, [schedules, selectedScheduleId]);

    const selectedDayOfWeek = selectedSchedule?.day_of_week ?? null;

    const [startYear, startMonth] = startDate.split("-").map(Number);
    const [endYear, endMonth] = endDate.split("-").map(Number);

    const [calendarMonth, setCalendarMonth] = useState(() => ({
        year: startYear,
        month: startMonth - 1,
    }));

    const startMonthKey = startYear * 12 + startMonth - 1;
    const endMonthKey = endYear * 12 + endMonth - 1;
    const calendarMonthKey = calendarMonth.year * 12 + calendarMonth.month;
    const canGoPrevious = calendarMonthKey > startMonthKey;
    const canGoNext = calendarMonthKey < endMonthKey;

    // معرفة عدد الايام في الشهر
    const calendarDays = useMemo(() => {
        const {year, month} = calendarMonth;
        // معرفت عدد الايام في الشهر
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        // معرفة اول يوم في الشهر
        const firstDay = new Date(year, month, 1).getDay();
        return {daysInMonth, firstDay};
    }, [calendarMonth]);

    const isDayAllowed = useCallback(
        (dayNum: number) => {
            const {year, month} = calendarMonth;
            const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
            return isBookingDateAvailable({
                date,
                dayOfWeek: selectedDayOfWeek,
                isScheduleActive: selectedSchedule?.status === "active",
                isDoctorAvailable,
                today,
            });
        },
        [calendarMonth, isDoctorAvailable, selectedDayOfWeek, selectedSchedule?.status, today],
    );

    const hasAvailableDates = useMemo(() => {
        for (let date = startDate; date && date <= endDate; date = addLocalDays(date, 1)) {
            if (isBookingDateAvailable({
                date,
                dayOfWeek: selectedDayOfWeek,
                isScheduleActive: selectedSchedule?.status === "active",
                isDoctorAvailable,
                today,
            })) return true;
        }
        return false;
    }, [endDate, isDoctorAvailable, selectedDayOfWeek, selectedSchedule?.status, startDate, today]);

    useEffect(() => {
        if (appointmentDate && !isBookingDateAvailable({
            date: appointmentDate,
            dayOfWeek: selectedDayOfWeek,
            isScheduleActive: selectedSchedule?.status === "active",
            isDoctorAvailable,
            today,
        })) {
            onSelectDate("");
        }
    }, [appointmentDate, isDoctorAvailable, onSelectDate, selectedDayOfWeek, selectedSchedule?.status, today]);

    useEffect(() => {
        if (calendarMonthKey < startMonthKey || calendarMonthKey > endMonthKey) {
            setCalendarMonth({year: startYear, month: startMonth - 1});
        }
    }, [calendarMonthKey, endMonthKey, startMonth, startMonthKey, startYear]);

    const handleSelectDate = (dayNum: number) => {
        const {year, month} = calendarMonth;
        const mStr = String(month + 1).padStart(2, "0");
        const dStr = String(dayNum).padStart(2, "0");
        onSelectDate(`${year}-${mStr}-${dStr}`);
    };

    const handleNextMonth = () => {
        if (!canGoNext) return;
        setCalendarMonth((current) => ({
            year: current.month === 11 ? current.year + 1 : current.year,
            month: current.month === 11 ? 0 : current.month + 1,
        }));
    };

    const handlePrevMonth = () => {
        if (!canGoPrevious) return;
        setCalendarMonth((current) => ({
            year: current.month === 0 ? current.year - 1 : current.year,
            month: current.month === 0 ? 11 : current.month - 1,
        }));
    };

    if (!selectedSchedule) return null;

    return (
        <View className="mt-5">
            <Text
                className="mb-2 font-sans-bold text-sm text-foreground"
                style={{textAlign: "right"}}>
                اختر تاريخ الموعد
            </Text>

            {/* ملاحظة اليوم المسموح */}
            <View className="mb-3 flex-row-reverse items-center gap-2 rounded-xl border border-primary/20 bg-primary-muted p-3">
                <Ionicons name="information-circle" size={18} color={colors.info} />
                <Text
                className="flex-1 font-sans-medium text-xs text-primary"
                    style={{textAlign: "right"}}>
                    يمكنك اختيار أيام{" "}
                    <Text className="font-sans-bold">{selectedDayOfWeek}</Text>{" "}
                    المتاحة خلال الأيام السبعة القادمة فقط
                </Text>
            </View>

            {!hasAvailableDates ? (
                <Text
                    className="mb-3 font-sans-medium text-xs text-muted-foreground"
                    style={{textAlign: "right"}}>
                    لا توجد مواعيد متاحة لهذا الدوام خلال فترة الحجز الحالية
                </Text>
            ) : null}

            {/* بطاقة التقويم */}
            <View
                className={`rounded-2xl border p-4 ${
                    errorMessage
                        ? "border-error bg-error-muted/20"
                        : "border-border bg-muted"
                }`}>
                {/* التنقل بين الأشهر الواقعة ضمن نطاق الحجز فقط */}
                <View className="mb-3 flex-row-reverse items-center justify-between">
                    <Text
                        className="font-sans-bold text-base text-foreground">
                        {MONTHS_AR[calendarMonth.month]} {calendarMonth.year}
                    </Text>
                    <View className="flex-row items-center gap-2">
                        {/* زر الشهر التالي */}
                        <Pressable
                            disabled={!canGoNext}
                            onPress={handleNextMonth}
                            className={`size-8 items-center justify-center rounded-lg bg-card ${!canGoNext ? "opacity-30" : "active:opacity-70"}`}>
                            <Ionicons
                                name="chevron-forward"
                                size={16}
                                color={colors.foreground}
                            />
                        </Pressable>
                        {/* زر الشهر السابق */}
                        <Pressable
                            disabled={!canGoPrevious}
                            onPress={handlePrevMonth}
                            className={`size-8 items-center justify-center rounded-lg bg-card ${!canGoPrevious ? "opacity-30" : "active:opacity-70"}`}>
                            <Ionicons
                                name="chevron-back"
                                size={16}
                                color={colors.foreground}
                            />
                        </Pressable>
                    </View>
                </View>

                {/* أسماء الأيام */}
                <View className="mb-2 flex-row-reverse justify-between">
                    {DAYS_AR_SHORT.map((day, idx) => (
                        <View key={idx} className="w-10 items-center">
                            <Text className="font-sans-bold text-xs text-muted-foreground">
                                {day}
                            </Text>
                        </View>
                    ))}
                </View>

                {/* شبكة الأيام */}
                <View className="flex-row-reverse flex-wrap">
                    {Array.from({length: calendarDays.firstDay}).map(
                        (_, idx) => (
                            <View
                                key={`empty-${idx}`}
                                className="my-0.5 h-10 w-11"
                            />
                        ),
                    )}
                    {Array.from({length: calendarDays.daysInMonth}).map(
                        (_, idx) => {
                            const dayNum = idx + 1;
                            const allowed = isDayAllowed(dayNum);
                            const {year, month} = calendarMonth;
                            const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
                            const isSelected = appointmentDate === dateStr;

                            return (
                                <View
                                    key={dayNum}
                                    className="my-0.5 w-11 items-center">
                                    <Pressable
                                        disabled={!allowed}
                                        onPress={() => handleSelectDate(dayNum)}
                                        className={`size-10 items-center justify-center rounded-xl ${
                                            isSelected
                                                ? "bg-primary shadow-md"
                                                : allowed
                                                  ? "border border-primary/50 bg-primary-muted"
                                                  : "bg-transparent"
                                        }`}>
                                        <Text
                                            className={`font-sans-bold text-sm ${
                                                isSelected
                                                    ? "text-primary-foreground"
                                                    : allowed
                                                      ? "text-primary"
                                                      : "text-disabled-foreground"
                                            }`}>
                                            {dayNum}
                                        </Text>
                                    </Pressable>
                                </View>
                            );
                        },
                    )}
                </View>
            </View>

            {/* التاريخ المختار */}
            {appointmentDate ? (
                <View className="mt-2 flex-row-reverse items-center gap-2 rounded-xl border border-primary/20 bg-primary-muted px-3 py-2">
                    <Ionicons
                        name="checkmark-circle"
                        size={16}
                        color={colors.primary}
                    />
                    <Text className="font-sans-bold text-sm text-primary">
                        التاريخ المختار: {appointmentDate}
                    </Text>
                </View>
            ) : null}

            {errorMessage ? (
                <Text
                    className="mt-1 font-sans-medium text-xs text-error"
                    style={{textAlign: "right"}}>
                    {errorMessage}
                </Text>
            ) : null}
        </View>
    );
};

export default memo(AppointmentCalendar);
