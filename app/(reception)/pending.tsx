import {useNetworkStore} from "@/store/network.store";
import OnlineContent from "@/components/shared/OnlineContent";
import CardAppointments from "@/components/appointments/CardAppointments";
import AppointmentReviewModal from "@/components/reception/AppointmentReviewModal";
import ReceptionHeader from "@/components/reception/ReceptionHeader";
import RejectConfirmationModal from "@/components/reception/RejectConfirmationModal";
import SearchBar from "@/components/shared/SearchBar";
import AppointmentCardSkeleton from "@/components/skeletons/AppointmentCardSkeleton";
import {usePendingAppointments} from "@/hooks/appointments/usePendingAppointments";
import {useDebounce} from "@/hooks/shared/useDebounce";
import {useOnlineGuard} from "@/hooks/shared/useOnlineGuard";
import {useSemanticColors} from "@/constants/semantic-colors";
import {Appointment} from "@/validation/appointments/schemas/appointment.schema";
import {Ionicons} from "@expo/vector-icons";
import {styled} from "nativewind";
import {useCallback, useEffect, useRef, useState} from "react";
import {FlatList, Keyboard, Pressable, RefreshControl, Text, TouchableWithoutFeedback, View} from "react-native";
import {SafeAreaView as RNSafeAreaView} from "react-native-safe-area-context";

const SafeAreaView = styled(RNSafeAreaView);

export default function PendingAppointmentsScreen() {
    const colors = useSemanticColors();
    const {checkOnline} = useOnlineGuard();
    const [searchQuery, setSearchQuery] = useState("");
    const debouncedSearch = useDebounce(searchQuery, 300);

    const {
        pendingAppointments,
        count: totalPendingCount,
        isLoading,
        isError,
        refetch,
        isRefetching,
        acceptAppointment,
        rejectAppointment,
        isSubmitting,
    } = usePendingAppointments(debouncedSearch);

    // Modals state
    const [selectedAppointment, setSelectedAppointment] =
        useState<Appointment | null>(null);
    const online = useNetworkStore((state) => state.isOnline);
    const [isRejectOpen, setIsRejectOpen] = useState(false);
    const [statusFeedback, setStatusFeedback] = useState<"approved" | "rejected" | null>(null);
    const feedbackTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => () => {
        if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
    }, []);

    useEffect(() => {
        if (!online) {
            setSelectedAppointment(null);
            setIsRejectOpen(false);
        }
    }, [online]);

    const showStatusFeedback = useCallback((status: "approved" | "rejected") => {
        setStatusFeedback(status);
        if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
        feedbackTimeoutRef.current = setTimeout(() => {
            setStatusFeedback(null);
            setIsRejectOpen(false);
            setSelectedAppointment(null);
        }, 2000);
    }, []);

    const handleAcceptAppointment = (adminNotes?: string) => {
        if (!selectedAppointment) return;
        if (!checkOnline()) return;
        acceptAppointment(
            selectedAppointment.appointment_id,
            adminNotes,
            () => showStatusFeedback("approved"),
        );
    };

    const handleConfirmReject = (adminNotes: string) => {
        if (!selectedAppointment) return;
        if (!checkOnline()) return;
        rejectAppointment(
            selectedAppointment.appointment_id,
            adminNotes,
            () => showStatusFeedback("rejected"),
        );
    };

    const onRefresh = useCallback(() => {
        refetch();
    }, [refetch]);


    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <SafeAreaView edges={["top", "left", "right"]} className="flex-1 bg-background p-5 pb-0">
                {/* Separate Reception Header Component */}
                <ReceptionHeader />
                <OnlineContent>
                {/* Header / Info Badge */}
                <View className="mb-4">
                    <View className="flex-row-reverse items-center justify-between">
                        <View className="items-end">
                            <Text className="font-sans-bold text-xl text-foreground">
                                الحجوزات المعلقة
                            </Text>
                            <Text className="font-sans-medium text-xs text-muted-foreground mt-0.5">
                                الطلبات الجديدة بانتظار المراجعة والاعتماد
                            </Text>
                        </View>

                        {/* Pending Count Pill */}
                        <View className="flex-row-reverse items-center gap-1.5 my-3 rounded-full px-3 py-1 bg-warning-muted border border-warning/30">
                            <View className="size-2 rounded-full bg-warning" />
                            <Text className="font-sans-bold text-xs text-warning">
                                {totalPendingCount} معلقة
                            </Text>
                        </View>
                    </View>

                    {/* شريط البحث السريع */}
                    <SearchBar
                        placeholder={"ابحث باسم المريض..."}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        isLoading={isLoading}
                    />
                </View>

                {/* القائمة الرئيسية للحجوزات المعلقة */}
                <FlatList
                    data={pendingAppointments}
                    keyExtractor={(item) => String(item.appointment_id)}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{
                        flexGrow: 1,
                        paddingBottom: 24,
                    }}
                    refreshControl={
                        <RefreshControl
                            refreshing={isRefetching}
                            onRefresh={onRefresh}
                            colors={[colors.primary]}
                            tintColor={colors.primary}
                        />
                    }
                    renderItem={({item}) => (
                        <CardAppointments
                            appointment={item}
                            onPress={() => setSelectedAppointment(item)}
                            actionArea={
                                <Pressable
                                    onPress={() => setSelectedAppointment(item)}
                                    className="w-full flex-row-reverse items-center justify-center gap-2 rounded-2xl bg-primary py-2.5 active:opacity-85 shadow-xs">
                                    <Ionicons
                                        name="clipboard-outline"
                                        size={16}
                                        color={colors.primaryForeground}
                                    />
                                    <Text className="font-sans-bold text-xs text-primary-foreground">
                                        مراجعة الطلب
                                    </Text>
                                </Pressable>
                            }
                        />
                    )}
                    ListEmptyComponent={
                        isLoading ? (
                            <AppointmentCardSkeleton count={4} />
                        ) : isError ? (
                            <View className="py-14 items-center justify-center rounded-3xl border border-error/20 bg-error-muted p-6">
                                <Ionicons
                                    name="alert-circle-outline"
                                    size={40}
                                    color={colors.error}
                                />
                                <Text className="mt-3 text-center font-sans-bold text-sm text-error">
                                    حدث خطأ أثناء تحميل الحجوزات المعلقة
                                </Text>
                                <Pressable
                                    onPress={() => refetch()}
                                    className="mt-4 rounded-xl bg-error px-5 py-2">
                                    <Text className="font-sans-bold text-xs text-primary-foreground">
                                        إعادة المحاولة
                                    </Text>
                                </Pressable>
                            </View>
                        ) : (
                            <View className="mt-4 items-center justify-center rounded-3xl border border-border bg-card p-8 shadow-xs">
                                <View className="size-20 rounded-full bg-success-muted border-2 border-success/20 items-center justify-center mb-4">
                                    <Ionicons
                                        name="checkmark-done-circle-outline"
                                        size={38}
                                        color={colors.success}
                                    />
                                </View>
                                <Text className="text-center font-sans-bold text-base text-foreground">
                                    {searchQuery.trim()
                                        ? `لا توجد نتائج مطابقة لـ "${searchQuery.trim()}"`
                                        : "لا توجد حجوزات معلقة حالياً"}
                                </Text>
                                <Text className="mt-1.5 text-center font-sans-medium text-xs text-muted-foreground leading-5">
                                    {searchQuery.trim()
                                        ? "جرب البحث باسم آخر أو إفراغ خانة البحث."
                                        : "جميع طلبات الحجز تمت مراجعتها بالكامل."}
                                </Text>
                            </View>
                        )
                    }
                />

                {/* نافذة مراجعة الحجز */}
                <AppointmentReviewModal
                    visible={!!selectedAppointment && !isRejectOpen}
                    onClose={() => setSelectedAppointment(null)}
                    appointment={selectedAppointment}
                    onAccept={handleAcceptAppointment}
                    onOpenReject={() => setIsRejectOpen(true)}
                    isSubmitting={isSubmitting}
                    feedback={statusFeedback === "approved" ? statusFeedback : null}
                />

                {/* نافذة تأكيد الرفض مع سبب الرفض */}
                <RejectConfirmationModal
                    visible={isRejectOpen}
                    onClose={() => setIsRejectOpen(false)}
                    appointment={selectedAppointment}
                    onConfirmReject={handleConfirmReject}
                    isSubmitting={isSubmitting}
                    feedback={statusFeedback === "rejected" ? statusFeedback : null}
                />
                </OnlineContent>
            </SafeAreaView>
        </TouchableWithoutFeedback>
    );
}
