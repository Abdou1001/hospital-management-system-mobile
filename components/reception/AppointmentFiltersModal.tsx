import React, { useState } from "react";
import {
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import ExpandableModal from "@/components/ui/ExpandableModal";
import {useSemanticColors} from "@/constants/semantic-colors";

export interface FilterState {
    status?: string;
    appointment_date?: string;
    from_date?: string;
    to_date?: string;
    patient_gender?: string;
    day_of_week?: string;
    shift_type?: string;
}

interface AppointmentFiltersModalProps {
    visible: boolean;
    onClose: () => void;
    filters: FilterState;
    onApplyFilters: (filters: FilterState) => void;
    onResetFilters: () => void;
}

const DAYS_OF_WEEK = [
    "السبت",
    "الاحد",
    "الاثنين",
    "الثلاثاء",
    "الاربعاء",
    "الخميس",
    "الجمعة",
];

const STATUS_OPTIONS = [
    { key: "", label: "كل الحالات" },
    { key: "pending", label: "معلقة" },
    { key: "approved", label: "مقبولة" },
    { key: "rejected", label: "مرفوضة" },
    { key: "cancelled", label: "ملغاة" },
];

function getTodayString(): string {
    const d = new Date();
    return d.toISOString().split("T")[0];
}

function getTomorrowString(): string {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
}

function getWeekRange(): { from: string; to: string } {
    const now = new Date();
    const end = new Date();
    end.setDate(end.getDate() + 7);
    return {
        from: now.toISOString().split("T")[0],
        to: end.toISOString().split("T")[0],
    };
}

const AppointmentFiltersModal: React.FC<AppointmentFiltersModalProps> = ({
    visible,
    onClose,
    filters,
    onApplyFilters,
    onResetFilters,
}) => {
    const colors = useSemanticColors();

    const [tempFilters, setTempFilters] = useState<FilterState>(filters);
    const [dateMode, setDateMode] = useState<"none" | "today" | "tomorrow" | "week" | "custom">(
        () => {
            if (filters.appointment_date === getTodayString()) return "today";
            if (filters.appointment_date === getTomorrowString()) return "tomorrow";
            if (filters.from_date || filters.to_date) return "custom";
            return "none";
        }
    );

    const handleApply = () => {
        onApplyFilters(tempFilters);
        onClose();
    };

    const handleReset = () => {
        setTempFilters({});
        setDateMode("none");
        onResetFilters();
        onClose();
    };

    const selectDatePreset = (preset: "none" | "today" | "tomorrow" | "week" | "custom") => {
        setDateMode(preset);
        if (preset === "none") {
            setTempFilters((prev) => ({
                ...prev,
                appointment_date: undefined,
                from_date: undefined,
                to_date: undefined,
            }));
        } else if (preset === "today") {
            setTempFilters((prev) => ({
                ...prev,
                appointment_date: getTodayString(),
                from_date: undefined,
                to_date: undefined,
            }));
        } else if (preset === "tomorrow") {
            setTempFilters((prev) => ({
                ...prev,
                appointment_date: getTomorrowString(),
                from_date: undefined,
                to_date: undefined,
            }));
        } else if (preset === "week") {
            const range = getWeekRange();
            setTempFilters((prev) => ({
                ...prev,
                appointment_date: undefined,
                from_date: range.from,
                to_date: range.to,
            }));
        }
    };

    return (
        <ExpandableModal
            visible={visible}
            onClose={onClose}
            title="تصفية الحجوزات"
            subtitle="خصص نتائج البحث وفق المعايير المطلوبة"
            iconName="filter-outline"
            iconColor={colors.secondary}
            iconBgClass="bg-secondary-muted">
            <View className="p-4 space-y-5">
                {/* 1. حالة الحجز */}
                <View>
                    <Text className="text-right font-sans-bold text-xs mb-2.5 text-foreground">
                        حالة الحجز:
                    </Text>
                    <View className="flex-row-reverse flex-wrap gap-2">
                        {STATUS_OPTIONS.map((opt) => {
                            const isSelected =
                                (tempFilters.status || "") === opt.key;
                            return (
                                <Pressable
                                    key={opt.key}
                                    onPress={() =>
                                        setTempFilters((prev) => ({
                                            ...prev,
                                            status: opt.key || undefined,
                                        }))
                                    }
                                    className={`rounded-xl px-3.5 py-2 border ${
                                        isSelected
                                        ? "bg-primary border-primary"
                                        : "bg-muted border-border"
                                    }`}>
                                    <Text
                                        className={`font-sans-bold text-xs ${
                                            isSelected
                                                ? "text-primary-foreground"
                                                : "text-foreground"
                                        }`}>
                                        {opt.label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                </View>

                {/* 2. تاريخ الحجز */}
                <View className="mt-4">
                    <Text className="text-right font-sans-bold text-xs mb-2.5 text-foreground">
                        تاريخ الحجز:
                    </Text>
                    <View className="flex-row-reverse flex-wrap gap-2 mb-3">
                        {[
                            { key: "none", label: "كل الأوقات" },
                            { key: "today", label: "اليوم" },
                            { key: "tomorrow", label: "غداً" },
                            { key: "week", label: "خلال أسبوع" },
                            { key: "custom", label: "تاريخ مخصص" },
                        ].map((d) => (
                            <Pressable
                                key={d.key}
                                onPress={() => selectDatePreset(d.key as any)}
                                className={`rounded-xl px-3 py-1.5 border ${
                                    dateMode === d.key
                                        ? "bg-primary border-primary"
                                        : "bg-muted border-border"
                                }`}>
                                <Text
                                    className={`font-sans-medium text-xs ${
                                        dateMode === d.key
                                            ? "text-primary-foreground"
                                            : "text-foreground"
                                    }`}>
                                    {d.label}
                                </Text>
                            </Pressable>
                        ))}
                    </View>

                    {/* حقول تاريخ مخصص إذا اختار custom */}
                    {dateMode === "custom" && (
                        <View className="flex-row-reverse items-center gap-2 mt-1">
                            <View className="flex-1">
                                <Text className="text-right font-sans-medium text-[11px] mb-1 text-muted-foreground">
                                    من تاريخ:
                                </Text>
                                <TextInput
                                    value={tempFilters.from_date || ""}
                                    onChangeText={(v) =>
                                        setTempFilters((prev) => ({
                                            ...prev,
                                            from_date: v,
                                            appointment_date: undefined,
                                        }))
                                    }
                                    placeholder="YYYY-MM-DD"
                                    placeholderTextColor={colors.mutedForeground}
                                    className="rounded-xl border border-border bg-input px-3 py-2 text-center font-sans-medium text-xs text-foreground"
                                />
                            </View>
                            <View className="flex-1">
                                <Text className="text-right font-sans-medium text-[11px] mb-1 text-muted-foreground">
                                    إلى تاريخ:
                                </Text>
                                <TextInput
                                    value={tempFilters.to_date || ""}
                                    onChangeText={(v) =>
                                        setTempFilters((prev) => ({
                                            ...prev,
                                            to_date: v,
                                            appointment_date: undefined,
                                        }))
                                    }
                                    placeholder="YYYY-MM-DD"
                                    placeholderTextColor={colors.mutedForeground}
                                    className="rounded-xl border border-border bg-input px-3 py-2 text-center font-sans-medium text-xs text-foreground"
                                />
                            </View>
                        </View>
                    )}
                </View>

                {/* 3. جنس المريض */}
                <View className="mt-4">
                    <Text className="text-right font-sans-bold text-xs mb-2.5 text-foreground">
                        جنس المريض:
                    </Text>
                    <View className="flex-row-reverse gap-2">
                        {[
                            { key: "", label: "الكل" },
                            { key: "ذكر", label: "ذكر" },
                            { key: "أنثى", label: "أنثى" },
                        ].map((g) => {
                            const isSelected =
                                (tempFilters.patient_gender || "") === g.key;
                            return (
                                <Pressable
                                    key={g.key}
                                    onPress={() =>
                                        setTempFilters((prev) => ({
                                            ...prev,
                                            patient_gender: g.key || undefined,
                                        }))
                                    }
                                    className={`flex-1 items-center justify-center rounded-xl py-2 border ${
                                        isSelected
                                        ? "bg-primary border-primary"
                                        : "bg-muted border-border"
                                    }`}>
                                    <Text
                                        className={`font-sans-bold text-xs ${
                                            isSelected
                                                ? "text-primary-foreground"
                                                : "text-foreground"
                                        }`}>
                                        {g.label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                </View>

                {/* 4. اليوم من الأسبوع */}
                <View className="mt-4">
                    <Text className="text-right font-sans-bold text-xs mb-2.5 text-foreground">
                        يوم الدوام:
                    </Text>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{
                            flexDirection: "row-reverse",
                            gap: 8,
                        }}>
                        <Pressable
                            onPress={() =>
                                setTempFilters((prev) => ({
                                    ...prev,
                                    day_of_week: undefined,
                                }))
                            }
                            className={`rounded-xl px-3 py-1.5 border ${
                                !tempFilters.day_of_week
                                    ? "bg-primary border-primary"
                                    : "bg-muted border-border"
                            }`}>
                            <Text
                                className={`font-sans-medium text-xs ${
                                    !tempFilters.day_of_week
                                        ? "text-primary-foreground"
                                        : "text-foreground"
                                }`}>
                                كل الأيام
                            </Text>
                        </Pressable>
                        {DAYS_OF_WEEK.map((day) => {
                            const isSelected = tempFilters.day_of_week === day;
                            return (
                                <Pressable
                                    key={day}
                                    onPress={() =>
                                        setTempFilters((prev) => ({
                                            ...prev,
                                            day_of_week: isSelected
                                                ? undefined
                                                : day,
                                        }))
                                    }
                                    className={`rounded-xl px-3 py-1.5 border ${
                                        isSelected
                                            ? "bg-primary border-primary"
                                            : "bg-muted border-border"
                                    }`}>
                                    <Text
                                        className={`font-sans-medium text-xs ${
                                            isSelected
                                                ? "text-primary-foreground"
                                                : "text-foreground"
                                        }`}>
                                        {day}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </ScrollView>
                </View>

                {/* أزرار الإجراء: تطبيق / إعادة تعيين */}
                <View className="mt-6 flex-row-reverse items-center gap-3">
                    <Pressable
                        onPress={handleApply}
                        className="flex-1 items-center justify-center rounded-2xl py-3.5 bg-primary active:opacity-85 shadow-xs">
                        <Text className="font-sans-bold text-sm text-primary-foreground">
                            تطبيق الفلاتر
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={handleReset}
                        className="px-5 py-3.5 rounded-2xl border border-border bg-card active:opacity-80">
                        <Text className="font-sans-medium text-sm text-foreground">
                            إعادة تعيين
                        </Text>
                    </Pressable>
                </View>
            </View>
        </ExpandableModal>
    );
};

export default AppointmentFiltersModal;
