import OnlineContent from "@/components/shared/OnlineContent";
import {AppointmentFilters} from "@/api/appointments.api";
import CardAppointments from "@/components/appointments/CardAppointments";
import AppointmentFiltersModal, {
    FilterState,
} from "@/components/reception/AppointmentFiltersModal";
import { ReceptionHeader } from "@/components/reception/ReceptionHeader";
import SearchBar from "@/components/shared/SearchBar";
import { AppointmentCardSkeleton } from "@/components/skeletons/AppointmentCardSkeleton";
import {useSemanticColors} from "@/constants/semantic-colors";
import {useDebounce} from "@/hooks/shared/useDebounce";
import {Appointment} from "@/validation/appointments/schemas/appointment.schema";
import {Ionicons} from "@expo/vector-icons";
import {styled} from "nativewind";
import React, {useCallback, useMemo, useState} from "react";
import {Controller, useForm} from "react-hook-form";
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    View,
} from "react-native";
import {SafeAreaView as RNSafeAreaView} from "react-native-safe-area-context";

const SafeAreaView = styled(RNSafeAreaView);

export interface AppointmentListFilterValues extends FilterState {
    keyword: string;
    status: string;
}

const QUICK_STATUS_TABS = [
    {key: "", label: "الكل"},
    {key: "pending", label: "معلقة"},
    {key: "approved", label: "مقبولة"},
    {key: "rejected", label: "مرفوضة"},
    {key: "cancelled", label: "ملغاة"},
];

interface AppointmentsListScreenProps {
    useAppointmentsQuery: (params: AppointmentFilters) => any;
    headerTitle?: string;
    headerSubtitle?: string;
    headerBackAction?: () => void;
    title: string;
    subtitle: string;
    readOnly?: boolean;
    onAppointmentPress?: (appointment: Appointment) => void;
    renderActionArea?: (appointment: Appointment) => React.ReactNode;
    children?: React.ReactNode;
}

/** Shared reception/doctor appointments screen. Data source and actions are supplied by each role. */
export default function AppointmentsListScreen({
    useAppointmentsQuery,
    headerTitle,
    headerSubtitle,
    headerBackAction,
    title,
    subtitle,
    readOnly = false,
    onAppointmentPress,
    renderActionArea,
    children,
}: AppointmentsListScreenProps) {
    const colors = useSemanticColors();
    const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
    const {control, watch, setValue, reset} =
        useForm<AppointmentListFilterValues>({
            defaultValues: {
                keyword: "",
                status: "",
                appointment_date: undefined,
                from_date: undefined,
                to_date: undefined,
                patient_gender: undefined,
                day_of_week: undefined,
            },
        });
    const formValues = watch();
    const debouncedKeyword = useDebounce(formValues.keyword, 350);
    const queryParams = useMemo(
        () => ({
            limit: 15,
            status: formValues.status || undefined,
            appointment_date: formValues.appointment_date || undefined,
            from_date: formValues.from_date || undefined,
            to_date: formValues.to_date || undefined,
            patient_gender: formValues.patient_gender || undefined,
            day_of_week: formValues.day_of_week || undefined,
            keyword: debouncedKeyword?.trim() || undefined,
        }),
        [formValues, debouncedKeyword],
    );
    const query = useAppointmentsQuery(queryParams);
    const appointments: Appointment[] = useMemo(
        () =>
            query.data?.pages?.flatMap((page: any) => page.results || []) || [],
        [query.data],
    );
    const activeFilterCount =
        Number(
            !!(
                formValues.appointment_date ||
                formValues.from_date ||
                formValues.to_date
            ),
        ) +
        Number(!!formValues.patient_gender) +
        Number(!!formValues.day_of_week);
    const onRefresh = useCallback(() => {
        query.refetch();
    }, [query]);
    const handleApplyFilters = (filters: FilterState) => {
        setValue("appointment_date", filters.appointment_date);
        setValue("from_date", filters.from_date);
        setValue("to_date", filters.to_date);
        setValue("patient_gender", filters.patient_gender);
        setValue("day_of_week", filters.day_of_week);
        if (filters.status !== undefined) setValue("status", filters.status);
    };
    const handleResetFilters = () =>
        reset({
            keyword: formValues.keyword,
            status: formValues.status,
            appointment_date: undefined,
            from_date: undefined,
            to_date: undefined,
            patient_gender: undefined,
            day_of_week: undefined,
        });

    return (
        <SafeAreaView edges={["top", "left", "right"]} className="flex-1 bg-background p-4 pb-0">
            <ReceptionHeader
                title={headerTitle}
                subtitle={headerSubtitle}
                onBack={headerBackAction}
            />
            <OnlineContent>
            <View className="mb-3">
                <View className="flex-row-reverse items-center justify-between">
                    <View className="items-end">
                        <Text className="font-sans-bold text-xl text-foreground">
                            {title}
                        </Text>
                        <Text className="mt-0.5 font-sans-medium text-xs text-muted-foreground">
                            {subtitle}
                        </Text>
                    </View>
                    <Pressable
                        onPress={() => setIsFilterModalOpen(true)}
                        hitSlop={{top: 6, bottom: 6, left: 6, right: 6}}
                        className={`relative flex-row-reverse items-center gap-1.5 rounded-2xl border px-3.5 py-2 ${activeFilterCount > 0 ? "border-primary bg-primary-muted" : "border-border bg-card shadow-xs active:opacity-80"}`}>
                        <Ionicons
                            name="options-outline"
                            size={16}
                            color={
                                activeFilterCount > 0
                                    ? colors.primary
                                    : colors.mutedForeground
                            }
                        />
                        <Text
                            className={`font-sans-bold text-xs ${activeFilterCount > 0 ? "text-primary" : "text-foreground"}`}>
                            الفلاتر
                        </Text>
                        {activeFilterCount > 0 ? (
                            <View className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-primary" />
                        ) : null}
                    </Pressable>
                </View>
                <Controller
                    control={control}
                    name="keyword"
                    render={({field: {value, onChange}}) => (
                        <SearchBar
                            placeholder="ابحث باسم المريض أو رقم الهاتف..."
                            value={value}
                            onChangeText={onChange}
                            isLoading={query.isLoading}
                        />
                    )}
                />
                <View className="mt-3">
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{
                            flexDirection: "row-reverse",
                            gap: 16,
                        }}>
                        {QUICK_STATUS_TABS.map((tab) => {
                            const isSelected =
                                (formValues.status || "") === tab.key;
                            return (
                                <Pressable
                                    key={tab.key}
                                    onPress={() => setValue("status", tab.key)}
                                    className={`rounded-2xl border px-4.5 py-2.5 ${isSelected ? "border-primary bg-primary shadow-xs" : "border-border bg-card shadow-xs active:opacity-80"}`}>
                                    <Text
                                        className={`font-sans-bold text-xs ${isSelected ? "text-primary-foreground" : "text-foreground"}`}>
                                        {tab.label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </ScrollView>
                </View>
            </View>
            <FlatList
                data={appointments}
                keyExtractor={(item) => String(item.appointment_id)}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{flexGrow: 1, paddingBottom: 24}}
                onEndReached={() => {
                    if (query.hasNextPage && !query.isFetchingNextPage)
                        query.fetchNextPage();
                }}
                onEndReachedThreshold={0.4}
                refreshControl={
                    <RefreshControl
                        refreshing={query.isRefetching}
                        onRefresh={onRefresh}
                        colors={[colors.primary]}
                        tintColor={colors.primary}
                    />
                }
                renderItem={({item}) => (
                    <CardAppointments
                        appointment={item}
                        readOnly={readOnly}
                        onPress={() => onAppointmentPress?.(item)}
                        actionArea={renderActionArea?.(item)}
                    />
                )}
                ListFooterComponent={
                    query.isFetchingNextPage ? (
                        <View className="items-center justify-center py-4">
                            <ActivityIndicator size="small" color={colors.primary} />
                        </View>
                    ) : null
                }
                ListEmptyComponent={
                    query.isLoading ? (
                        <AppointmentCardSkeleton count={4} />
                    ) : query.isError ? (
                        <View className="items-center justify-center rounded-3xl border border-error/20 bg-error-muted p-6 py-14">
                            <Ionicons
                                name="alert-circle-outline"
                                size={40}
                                color={colors.error}
                            />
                            <Text className="mt-3 text-center font-sans-bold text-sm text-error">
                                حدث خطأ أثناء جلب الحجوزات
                            </Text>
                            <Pressable
                                onPress={() => query.refetch()}
                                className="mt-4 rounded-xl bg-error px-5 py-2">
                                <Text className="font-sans-bold text-xs text-primary-foreground">
                                    إعادة المحاولة
                                </Text>
                            </Pressable>
                        </View>
                    ) : (
                        <View className="mt-4 items-center justify-center rounded-3xl border border-border bg-card p-8 shadow-xs">
                            <View className="mb-4 size-20 items-center justify-center rounded-full border-2 border-primary/20 bg-primary-muted">
                                <Ionicons
                                    name="calendar-outline"
                                    size={36}
                                    color={colors.primary}
                                />
                            </View>
                            <Text className="text-center font-sans-bold text-base text-foreground">
                                لا توجد نتائج مطابقة
                            </Text>
                            <Text className="mt-1.5 text-center font-sans-medium text-xs leading-5 text-muted-foreground">
                                جرب تغيير كلمة البحث أو إعادة تعيين الفلاتر.
                            </Text>
                        </View>
                    )
                }
            />
            <AppointmentFiltersModal
                visible={isFilterModalOpen}
                onClose={() => setIsFilterModalOpen(false)}
                filters={{
                    status: formValues.status,
                    appointment_date: formValues.appointment_date,
                    from_date: formValues.from_date,
                    to_date: formValues.to_date,
                    patient_gender: formValues.patient_gender,
                    day_of_week: formValues.day_of_week,
                }}
                onApplyFilters={handleApplyFilters}
                onResetFilters={handleResetFilters}
            />
            {children}
            </OnlineContent>
        </SafeAreaView>
    );
}
