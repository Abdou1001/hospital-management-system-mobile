import {DialogBody} from "@/components/ui/DialogBody";
import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
    Modal,
    Pressable,
    ScrollView,
    Text,
    View,
} from "react-native";
import {useSemanticColors} from "@/constants/semantic-colors";

interface DatePickerInputProps {
    value?: string; // YYYY-MM-DD
    onChange: (date: string) => void;
    label?: string;
    placeholder?: string;
    error?: string;
    minYear?: number;
    maxYear?: number;
}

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

const DAYS_AR = ["ح", "ن", "ث", "ر", "خ", "ج", "س"];

export const DatePickerInput: React.FC<DatePickerInputProps> = ({
    value,
    onChange,
    label,
    placeholder = "اختر التاريخ",
    error,
    minYear = 1940,
    maxYear = new Date().getFullYear(),
}) => {
    const colors = useSemanticColors();
    const [modalVisible, setModalVisible] = useState(false);
    const [viewMode, setViewMode] = useState<"year" | "month" | "day">("year");

    // التحليل المبدئي للتاريخ المختار
    const initialDate = useMemo(() => {
        if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
            const [y, m, d] = value.split("-").map(Number);
            return new Date(y, m - 1, d);
        }
        return new Date(2000, 0, 1);
    }, [value]);

    const [selectedYear, setSelectedYear] = useState(initialDate.getFullYear());
    const [selectedMonth, setSelectedMonth] = useState(initialDate.getMonth());
    const [selectedDay, setSelectedDay] = useState(initialDate.getDate());

    const handleOpenModal = () => {
        if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
            const [y, m, d] = value.split("-").map(Number);
            setSelectedYear(y);
            setSelectedMonth(m - 1);
            setSelectedDay(d);
        }
        setViewMode("year");
        setModalVisible(true);
    };

    // حاسبة أيام الشهر
    const daysInMonth = useMemo(() => {
        return new Date(selectedYear, selectedMonth + 1, 0).getDate();
    }, [selectedYear, selectedMonth]);

    const firstDayOfWeek = useMemo(() => {
        return new Date(selectedYear, selectedMonth, 1).getDay();
    }, [selectedYear, selectedMonth]);

    const handlePrevMonth = () => {
        if (selectedMonth === 0) {
            if (selectedYear > minYear) {
                setSelectedYear(selectedYear - 1);
                setSelectedMonth(11);
            }
        } else {
            setSelectedMonth(selectedMonth - 1);
        }
    };

    const handleNextMonth = () => {
        if (selectedMonth === 11) {
            if (selectedYear < maxYear) {
                setSelectedYear(selectedYear + 1);
                setSelectedMonth(0);
            }
        } else {
            setSelectedMonth(selectedMonth + 1);
        }
    };

    const handleConfirm = () => {
        const validDay = Math.min(selectedDay, daysInMonth);
        const mStr = String(selectedMonth + 1).padStart(2, "0");
        const dStr = String(validDay).padStart(2, "0");
        const dateStr = `${selectedYear}-${mStr}-${dStr}`;
        onChange(dateStr);
        setModalVisible(false);
    };

    // قائمة السنوات لسرعة الاختيار
    const yearsList = useMemo(() => {
        const list: number[] = [];
        for (let y = maxYear; y >= minYear; y--) {
            list.push(y);
        }
        return list;
    }, [minYear, maxYear]);

    return (
        <View className="w-full">
            {label ? (
                <Text
                    className="mb-2 font-sans-bold text-sm text-foreground"
                    style={{ textAlign: "right" }}>
                    {label}
                </Text>
            ) : null}

            {/* زر فتح المودال */}
            <Pressable
                onPress={handleOpenModal}
                className={`h-14 w-full flex-row-reverse items-center justify-between rounded-2xl border px-4 ${
                    error ? "border-error bg-error-muted" : "border-border bg-input"
                }`}>
                <Text
                    className={`font-sans-medium text-base ${
                        value ? "text-foreground" : "text-muted-foreground"
                    }`}>
                    {value || placeholder}
                </Text>
                <Ionicons
                    name="calendar-outline"
                    size={22}
                    color={colors.mutedForeground}
                />
            </Pressable>

            {error ? (
                <Text
                    className="mt-1 font-sans-medium text-xs text-error"
                    style={{ textAlign: "right" }}>
                    {error}
                </Text>
            ) : null}

            {/* مودال التقويم */}
            <Modal
                visible={modalVisible}
                transparent
                statusBarTranslucent
                navigationBarTranslucent
                animationType="fade"
                onRequestClose={() => setModalVisible(false)}>
                <DialogBody className="flex-1 bg-foreground/60 px-5">
                    <View className="w-full max-w-sm rounded-3xl border border-border bg-card p-5 shadow-2xl">
                        {/* الهيدر العلوي للمودال */}
                        <View className="mb-3 flex-row-reverse items-center justify-between border-b border-border pb-3">
                            <View className="flex-row-reverse items-center gap-2">
                                <Ionicons name="calendar" size={20} color={colors.primary} />
                                <Text className="font-sans-bold text-lg text-primary">
                                    {viewMode === "year"
                                        ? "اختر السنة"
                                        : viewMode === "month"
                                          ? "اختر الشهر"
                                          : "اختر اليوم"}
                                </Text>
                            </View>
                            <Pressable
                                onPress={() => setModalVisible(false)}
                                className="rounded-full bg-muted p-1">
                                <Ionicons
                                    name="close"
                                    size={20}
                                    color={colors.mutedForeground}
                                />
                            </Pressable>
                        </View>

                        {/* شريط خطوات الاختيار (سنة -> شهر -> يوم) */}
                        <View className="mb-4 flex-row-reverse items-center justify-between gap-1.5 rounded-2xl bg-muted p-1.5">
                            {/* خطوة السنة */}
                            <Pressable
                                onPress={() => setViewMode("year")}
                                className={`flex-1 py-1.5 items-center justify-center rounded-xl ${
                                    viewMode === "year"
                                        ? "bg-primary shadow-sm"
                                        : "bg-transparent"
                                }`}>
                                <Text
                                    className={`font-sans-medium text-[10px] ${
                                        viewMode === "year"
                                            ? "text-primary-foreground/80"
                                            : "text-muted-foreground"
                                    }`}>
                                    السنة
                                </Text>
                                <Text
                                    className={`font-sans-bold text-xs ${
                                        viewMode === "year"
                                            ? "text-primary-foreground"
                                            : "text-foreground"
                                    }`}>
                                    {selectedYear}
                                </Text>
                            </Pressable>

                            {/* خطوة الشهر */}
                            <Pressable
                                onPress={() => setViewMode("month")}
                                className={`flex-1 py-1.5 items-center justify-center rounded-xl ${
                                    viewMode === "month"
                                        ? "bg-primary shadow-sm"
                                        : "bg-transparent"
                                }`}>
                                <Text
                                    className={`font-sans-medium text-[10px] ${
                                        viewMode === "month"
                                            ? "text-primary-foreground/80"
                                            : "text-muted-foreground"
                                    }`}>
                                    الشهر
                                </Text>
                                <Text
                                    className={`font-sans-bold text-xs ${
                                        viewMode === "month"
                                            ? "text-primary-foreground"
                                            : "text-foreground"
                                    }`}>
                                    {MONTHS_AR[selectedMonth]}
                                </Text>
                            </Pressable>

                            {/* خطوة اليوم */}
                            <Pressable
                                onPress={() => setViewMode("day")}
                                className={`flex-1 py-1.5 items-center justify-center rounded-xl ${
                                    viewMode === "day"
                                        ? "bg-primary shadow-sm"
                                        : "bg-transparent"
                                }`}>
                                <Text
                                    className={`font-sans-medium text-[10px] ${
                                        viewMode === "day"
                                            ? "text-primary-foreground/80"
                                            : "text-muted-foreground"
                                    }`}>
                                    اليوم
                                </Text>
                                <Text
                                    className={`font-sans-bold text-xs ${
                                        viewMode === "day"
                                            ? "text-primary-foreground"
                                            : "text-foreground"
                                    }`}>
                                    {Math.min(selectedDay, daysInMonth)}
                                </Text>
                            </Pressable>
                        </View>

                        {/* المحتوى بحسب الخطوة الحالية */}
                        {viewMode === "year" ? (
                            /* خطوة 1: اختيار السنة */
                            <View className="h-72 rounded-2xl bg-muted p-2">
                                <ScrollView nestedScrollEnabled showsVerticalScrollIndicator>
                                    <View className="flex-row-reverse flex-wrap justify-between gap-y-2 py-1">
                                        {yearsList.map((y) => {
                                            const isSelected = selectedYear === y;
                                            return (
                                                <Pressable
                                                    key={y}
                                                    onPress={() => {
                                                        setSelectedYear(y);
                                                        setViewMode("month");
                                                    }}
                                                    className={`w-[30%] py-2.5 items-center justify-center rounded-xl border ${
                                                        isSelected
                                                            ? "border-primary bg-primary shadow"
                                                            : "border-border bg-card"
                                                    }`}>
                                                    <Text
                                                        className={`font-sans-bold text-sm ${
                                                            isSelected
                                                                ? "text-primary-foreground"
                                                                : "text-foreground"
                                                        }`}>
                                                        {y}
                                                    </Text>
                                                </Pressable>
                                            );
                                        })}
                                    </View>
                                </ScrollView>
                            </View>
                        ) : viewMode === "month" ? (
                            /* خطوة 2: اختيار الشهر */
                            <View className="h-72 justify-center rounded-2xl bg-muted p-2">
                                <View className="flex-row-reverse flex-wrap justify-between gap-y-2.5">
                                    {MONTHS_AR.map((name, idx) => {
                                        const isSelected = selectedMonth === idx;
                                        return (
                                            <Pressable
                                                key={idx}
                                                onPress={() => {
                                                    setSelectedMonth(idx);
                                                    setViewMode("day");
                                                }}
                                                className={`w-[31%] py-3 items-center justify-center rounded-2xl border ${
                                                    isSelected
                                                        ? "border-primary bg-primary shadow"
                                                        : "border-border bg-card"
                                                }`}>
                                                <Text
                                                    className={`font-sans-bold text-sm ${
                                                        isSelected
                                                            ? "text-primary-foreground"
                                                            : "text-foreground"
                                                    }`}>
                                                    {name}
                                                </Text>
                                                <Text
                                                    className={`font-sans-medium text-xs mt-0.5 ${
                                                        isSelected
                                                            ? "text-primary-foreground/80"
                                                            : "text-muted-foreground"
                                                    }`}>
                                                    {idx + 1}
                                                </Text>
                                            </Pressable>
                                        );
                                    })}
                                </View>
                            </View>
                        ) : (
                            /* خطوة 3: اختيار اليوم */
                            <View className="min-h-[288px]">
                                {/* تنقل الشهر والسنة السريع داخل عرض اليوم */}
                                <View className="mb-3 flex-row-reverse items-center justify-between px-1">
                                    <View className="flex-row-reverse items-center gap-1.5">
                                        <Pressable
                                            onPress={() => setViewMode("month")}
                                            className="flex-row-reverse items-center gap-1 rounded-lg border border-primary/20 bg-primary-muted px-2.5 py-1">
                                            <Text className="font-sans-bold text-sm text-primary">
                                                {MONTHS_AR[selectedMonth]}
                                            </Text>
                                            <Ionicons name="chevron-down" size={14} color={colors.primary} />
                                        </Pressable>

                                        <Pressable
                                            onPress={() => setViewMode("year")}
                                            className="flex-row-reverse items-center gap-1 rounded-lg border border-primary/20 bg-primary-muted px-2.5 py-1">
                                            <Text className="font-sans-bold text-sm text-primary">
                                                {selectedYear}
                                            </Text>
                                            <Ionicons name="chevron-down" size={14} color={colors.primary} />
                                        </Pressable>
                                    </View>

                                    <View className="flex-row items-center gap-1.5">
                                        <Pressable
                                            onPress={handleNextMonth}
                                            className="size-8 items-center justify-center rounded-lg bg-muted">
                                            <Ionicons
                                                name="chevron-forward"
                                                size={16}
                                                color={colors.foreground}
                                            />
                                        </Pressable>
                                        <Pressable
                                            onPress={handlePrevMonth}
                                            className="size-8 items-center justify-center rounded-lg bg-muted">
                                            <Ionicons
                                                name="chevron-back"
                                                size={16}
                                                color={colors.foreground}
                                            />
                                        </Pressable>
                                    </View>
                                </View>

                                {/* أسماء أيام الأسبوع */}
                                <View className="flex-row-reverse mb-2">
                                    {DAYS_AR.map((day, idx) => (
                                        <View key={idx} className="w-[14.28%] items-center justify-center">
                                            <Text className="font-sans-bold text-xs text-muted-foreground">
                                                {day}
                                            </Text>
                                        </View>
                                    ))}
                                </View>

                                {/* شبكة أيام الشهر */}
                                <View className="flex-row-reverse flex-wrap">
                                    {/* فراغات بداية الشهر */}
                                    {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                                        <View key={`empty-${idx}`} className="w-[14.28%] h-9 my-0.5" />
                                    ))}

                                    {/* الأيام الفعلية */}
                                    {Array.from({ length: daysInMonth }).map((_, idx) => {
                                        const dayNum = idx + 1;
                                        const isSelected = Math.min(selectedDay, daysInMonth) === dayNum;

                                        return (
                                            <View key={dayNum} className="w-[14.28%] my-0.5 items-center justify-center">
                                                <Pressable
                                                    onPress={() => setSelectedDay(dayNum)}
                                                    className={`size-9 items-center justify-center rounded-xl ${
                                                        isSelected
                                                            ? "bg-primary shadow-md"
                                                            : "bg-transparent"
                                                    }`}>
                                                    <Text
                                                        className={`font-sans-bold text-sm ${
                                                            isSelected
                                                                ? "text-primary-foreground"
                                                                : "text-foreground"
                                                        }`}>
                                                        {dayNum}
                                                    </Text>
                                                </Pressable>
                                            </View>
                                        );
                                    })}
                                </View>
                            </View>
                        )}

                        {/* أزرار الإجراءات */}
                        <View className="mt-4 flex-row-reverse gap-3 border-t border-border pt-3">
                            <Pressable
                                onPress={handleConfirm}
                                className="h-12 flex-1 items-center justify-center rounded-xl bg-primary shadow">
                                <Text className="font-sans-bold text-sm text-primary-foreground">
                                    تأكيد الاختيار
                                </Text>
                            </Pressable>

                            <Pressable
                                onPress={() => setModalVisible(false)}
                                className="h-12 items-center justify-center rounded-xl bg-muted px-5">
                                <Text className="font-sans-bold text-sm text-muted-foreground">
                                    إلغاء
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                </DialogBody>
            </Modal>
        </View>
    );
};

export default DatePickerInput;

