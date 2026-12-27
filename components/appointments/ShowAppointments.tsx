import { useMyAppointments } from "@/hooks/appointments/useMyAppointments";
import { useNetworkStatus } from "@/hooks/shared/useNetworkStatus";
import {useSemanticColors} from "@/constants/semantic-colors";
import { Appointment } from "@/validation/appointments/schemas/appointment.schema";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { memo, useCallback, useMemo, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    RefreshControl,
    Text,
    View,
} from "react-native";
import CardAppointments from "./CardAppointments";
import AppointmentCardSkeleton from "@/components/skeletons/AppointmentCardSkeleton";
import RtlHorizontalScrollView from "@/components/ui/RtlHorizontalScrollView";

type FilterStatus = "all" | "approved" | "pending" | "cancelled" | "rejected";

const filterOptions: { key: FilterStatus; label: string }[] = [
    { key: "all", label: "الكل" },
    { key: "approved", label: "مؤكدة" },
    { key: "pending", label: "قيد الانتظار" },
    { key: "cancelled", label: "ملغية" },
    { key: "rejected", label: "مرفوضة" },
];

interface ShowAppointmentsProps {
    keyword?: string;
}

const ShowAppointments: React.FC<ShowAppointmentsProps> = ({ keyword }) => {
    const router = useRouter();
    const colors = useSemanticColors();
    const { isOnline } = useNetworkStatus();
    const [selectedFilter, setSelectedFilter] = useState<FilterStatus>("all");

    const queryFilter = useMemo(() => {
        const trimmed = keyword?.trim();
        const filterObj: any = {};
        if (selectedFilter !== "all") {
            filterObj.status = selectedFilter;
        }
        if (trimmed) {
            filterObj.keyword = trimmed;
        }
        return Object.keys(filterObj).length > 0 ? filterObj : undefined;
    }, [selectedFilter, keyword]);

    const {
        data,
        isLoading,
        isError,
        refetch,
        isRefetching,
        hasNextPage,
        fetchNextPage,
        isFetchingNextPage,
    } = useMyAppointments(queryFilter);

    const appointments: Appointment[] = useMemo(() => {
        const results = data?.pages.flatMap((page) => page.results) ?? [];
        if (selectedFilter === "all") {
            return results;
        }
        return results.filter((item) => item.status === selectedFilter);
    }, [data, selectedFilter]);

    const handleLoadMore = useCallback(() => {
        if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

    return (
        <View className="flex-1">
            {/* أزرار الفلترة حسب الحالة */}
            <View className="mb-4">
                <RtlHorizontalScrollView
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{
                        gap: 8,
                        paddingHorizontal: 2,
                    }}>
                    {filterOptions.map((filter) => {
                        const isSelected = selectedFilter === filter.key;
                        return (
                            <Pressable
                                key={filter.key}
                                onPress={() => setSelectedFilter(filter.key)}
                                className={`rounded-2xl px-4 py-2 border ${
                                    isSelected
                                        ? "bg-primary border-primary shadow-sm"
                                        : "bg-card border-border"
                                }`}>
                                <Text
                                    className={`font-sans-bold text-xs ${
                                        isSelected
                                            ? "text-primary-foreground"
                                            : "text-foreground"
                                    }`}>
                                    {filter.label}
                                </Text>
                            </Pressable>
                        );
                    })}
                </RtlHorizontalScrollView>
            </View>

            {/* الحجوزات */}
            <FlatList
                data={appointments}
                keyExtractor={(item) => String(item.appointment_id)}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                renderItem={({ item }) => (
                    <CardAppointments appointment={item} />
                )}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefetching}
                        onRefresh={refetch}
                        colors={[colors.primary]}
                        tintColor={colors.primary}
                    />
                }
                ListEmptyComponent={
                    isLoading ? (
                        <View className="py-4">
                            <AppointmentCardSkeleton count={4} />
                        </View>
                    ) : isError ? (
                        <View className="py-16 items-center justify-center rounded-3xl border border-error/20 bg-error-muted p-6">
                            <Ionicons
                                name="alert-circle-outline"
                                size={40}
                                color={colors.error}
                            />
                            <Text className="mt-3 text-center font-sans-bold text-base text-error">
                                حدث خطأ أثناء جلب الحجوزات
                            </Text>
                            <Pressable
                                onPress={() => refetch()}
                                className="mt-4 rounded-xl bg-error px-5 py-2.5">
                                <Text className="font-sans-bold text-xs text-primary-foreground">
                                    إعادة المحاولة
                                </Text>
                            </Pressable>
                        </View>
                    ) : (
                        <View className="mt-4 items-center justify-center rounded-3xl border border-border bg-card p-8">
                            <View className="size-20 rounded-full bg-primary-muted border-2 border-primary/20 items-center justify-center mb-4">
                                <Ionicons
                                    name={!isOnline ? "cloud-offline-outline" : "calendar-clear-outline"}
                                    size={36}
                                    color={!isOnline ? colors.mutedForeground : colors.primary}
                                />
                            </View>
                            <Text className="text-center font-sans-bold text-lg text-foreground">
                                {!isOnline
                                    ? "لا يتوفر اتصال بالإنترنت"
                                    : keyword?.trim()
                                    ? `لا توجد نتائج مطابقة لـ "${keyword.trim()}"`
                                    : selectedFilter === "all"
                                      ? "لا توجد لديك حجوزات حتى الآن"
                                      : "لا توجد حجوزات بهذه الحالة"}
                            </Text>
                            <Text className="mt-2 text-center font-sans-medium text-xs text-muted-foreground max-w-xs leading-5">
                                {!isOnline
                                    ? "يتطلب تحميل حجوزاتك لأول مرة وجود اتصال نشط بالإنترنت"
                                    : keyword?.trim()
                                    ? "تأكد من كتابة اسم الطبيب أو اسم المريض بشكل صحيح"
                                    : selectedFilter === "all"
                                      ? "يمكنك استعراض قائمة الأطباء واختيار الطبيب المناسب لحجز موعد جديد بكل سهولة."
                                      : "يمكنك تغيير الفلتر لعرض جميع الحجوزات الأخرى."}
                            </Text>

                            {selectedFilter === "all" && !keyword?.trim() && (
                                <Pressable
                                    onPress={() =>
                                        router.push("/(tabs)/doctors")
                                    }
                                    className="mt-5 rounded-2xl bg-secondary px-6 py-3 shadow-sm">
                                    <Text className="font-sans-bold text-sm text-secondary-foreground">
                                        تصفح الأطباء وحجز موعد
                                    </Text>
                                </Pressable>
                            )}
                        </View>
                    )
                }
                ListFooterComponent={
                    isFetchingNextPage ? (
                        <View className="py-4 items-center justify-center">
                            <ActivityIndicator size="small" color={colors.primary} />
                        </View>
                    ) : null
                }
            />
        </View>
    );
};

export default memo(ShowAppointments);
