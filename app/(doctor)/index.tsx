import DoctorDetailsContent from "@/components/doctors/DoctorDetailsContent";
import {DoctorBookingConfirmationModal, DoctorBookingResultModal, DoctorBookingStopModal} from "@/components/doctors/DoctorBookingControlModals";
import { DoctorDetailsSkeleton } from "@/components/skeletons/DoctorDetailsSkeleton";
import {useChangeMyDoctorBooking, useDoctorProfile} from "@/hooks/doctors/useDoctorDashboard";
import {useOnlineGuard} from "@/hooks/shared/useOnlineGuard";
import {useRouter} from "expo-router";
import {styled} from "nativewind";
import {Alert, Pressable, Text} from "react-native";
import {SafeAreaView as RNSafeAreaView} from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import {useState} from "react";

const SafeAreaView = styled(RNSafeAreaView);

export default function DoctorHome() {
    const router = useRouter();
    const {data, isLoading, isError, refetch} = useDoctorProfile();
    const {checkOnline} = useOnlineGuard();
    const bookingMutation = useChangeMyDoctorBooking();
    const [isStopModalOpen, setIsStopModalOpen] = useState(false);
    const [confirmation, setConfirmation] = useState<{reopening: boolean; reopenDate?: string} | null>(null);
    const [result, setResult] = useState<{reopening: boolean; cancelledCount?: number} | null>(null);
    if (isLoading) return <DoctorDetailsSkeleton />;
    if (isError || !data)
        return (
            <SafeAreaView className="flex-1 items-center justify-center bg-background p-6">
                <Text className="font-sans-bold text-foreground">تعذر جلب بيانات الطبيب</Text>
                <Pressable
                    onPress={() => refetch()}
                    className="mt-4 rounded-2xl bg-secondary px-5 py-3">
                    <Text className="font-sans-bold text-secondary-foreground">
                        إعادة المحاولة
                    </Text>
                </Pressable>
            </SafeAreaView>
        );
    const open = data.is_booking_open;
    const performBookingChange = (reopening: boolean, reopenDate?: string) => {
        if (bookingMutation.isPending || !checkOnline()) return;
        bookingMutation.mutate(reopening ? {} : reopenDate ? {booking_reopen_date: reopenDate} : {}, {onSuccess: (response) => { const cancelled = response.cancelled_appointments_count ?? response.data?.cancelled_appointments_count; setResult({reopening, cancelledCount: cancelled}); setConfirmation(null); void refetch(); }, onError: (error: any) => { setConfirmation(null); void refetch(); Toast.show({type: "error", text1: "تعذر تغيير حالة الحجوزات", text2: error?.response?.data?.message || "تم التحقق من الحالة الحالية، يرجى المحاولة لاحقًا."}); }});
    };
    const openConfirmation = () => setConfirmation({reopening: true});
    const showStopConfirmation = (reopenDate?: string) => {
        setIsStopModalOpen(false);
        setTimeout(() => Alert.alert("تأكيد إيقاف الحجوزات", "سيؤدي إيقاف استقبال الحجوزات إلى إلغاء الحجوزات المتأثرة بفترة الإيقاف وإشعار المرضى بذلك. هل أنت متأكد من المتابعة؟", [{text: "تراجع", style: "cancel"}, {text: "تأكيد الإيقاف", style: "destructive", onPress: () => performBookingChange(false, reopenDate)}]), 250);
    };
    const confirmBookingChange = () => { if (confirmation) performBookingChange(true); };
    return (
        <SafeAreaView className="flex-1 bg-background">
            <DoctorDetailsContent
                doctor={data}
                onBack={() => router.replace("/(tabs)")}
                actionLabel={
                    open
                        ? "إيقاف استقبال الحجوزات"
                        : "استئناف استقبال الحجوزات"
                }
                actionClassName={open ? "bg-error" : "bg-secondary"}
                actionTextClassName={open ? "text-primary-foreground" : "text-secondary-foreground"}
                actionBottomOffset={88}
                actionIcon={
                    open ? "pause-circle-outline" : "play-circle-outline"
                }
                onActionPress={() => { if (!checkOnline() || bookingMutation.isPending) return; if (open) setIsStopModalOpen(true); else openConfirmation(); }}
                contentBottomPaddingClassName="pb-52"
            />
            <DoctorBookingStopModal visible={isStopModalOpen} onClose={() => setIsStopModalOpen(false)} onContinue={showStopConfirmation} />
            <DoctorBookingConfirmationModal visible={!!confirmation} reopening pending={bookingMutation.isPending} onClose={() => !bookingMutation.isPending && setConfirmation(null)} onConfirm={confirmBookingChange} />
            <DoctorBookingResultModal visible={!!result} reopening={result?.reopening ?? false} cancelledCount={result?.cancelledCount} onClose={() => setResult(null)} />
        </SafeAreaView>
    );
}
