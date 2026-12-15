import BookingPageSkeleton from "@/components/skeletons/BookingPageSkeleton";
import {Ionicons} from "@expo/vector-icons";
import {zodResolver} from "@hookform/resolvers/zod";
import {useLocalSearchParams, useRouter} from "expo-router";
import {styled} from "nativewind";
import {useCallback, useEffect, useMemo, useState} from "react";
import {useForm} from "react-hook-form";
import {
    ActivityIndicator,
    Image,
    Keyboard,
    Pressable,
    ScrollView,
    Text,
    View,
} from "react-native";
import {SafeAreaView as RNSafeAreaView} from "react-native-safe-area-context";

import {getDoctorImageSource} from "@/components/doctors/ShowDoctors";
import {icons} from "@/constants/icons";
import {useSemanticColors} from "@/constants/semantic-colors";
import {useCreateAppointment} from "@/hooks/appointments/useCreateAppointment";
import {useAuth} from "@/hooks/auth/useAuth";
import {useDoctor} from "@/hooks/doctors/useDoctor";
import {useDoctorSchedulesByDoctor} from "@/hooks/doctorSchedules/useDoctorSchedulesByDoctor";
import {useBankAccounts} from "@/hooks/shared/useBankAccounts";
import {useOnlineGuard} from "@/hooks/shared/useOnlineGuard";
import {toast} from "@/lib/toast";
import {getDoctorFees} from "@/utils/fees";
import {isBookingDateAvailable} from "@/utils/bookingDates";
import {getDoctorBookingState} from "@/utils/doctorBooking";
import {cleanupPaymentReceiptImage, PaymentReceiptImage} from "@/utils/paymentReceiptImage";
import {
    BookingAppointmentFormValues,
    bookingAppointmentSchema,
} from "@/validation/appointments/schemas/booking-appointment.schema";

import AppointmentCalendar from "@/components/appointments/booking/AppointmentCalendar";
import BankAccountsSection from "@/components/appointments/booking/BankAccountsSection";
import BookingNotesInput from "@/components/appointments/booking/BookingNotesInput";
import DoctorMiniCard from "@/components/appointments/booking/DoctorMiniCard";
import FeesSummary from "@/components/appointments/booking/FeesSummary";
import PatientInfoForm from "@/components/appointments/booking/PatientInfoForm";
import PaymentReceiptUploader from "@/components/appointments/booking/PaymentReceiptUploader";
import SchedulePicker from "@/components/appointments/booking/SchedulePicker";
import SuccessModal from "@/components/appointments/booking/SuccessModal";

const SafeAreaView = styled(RNSafeAreaView);

const AppointmentBookingScreen = () => {
    const {id} = useLocalSearchParams<{id: string}>();
    const router = useRouter();
    const colors = useSemanticColors();
    const {user, isAuthenticated, isLoading} = useAuth();
    const { checkOnline } = useOnlineGuard();

    const doctorId = Number(id);
    const {data: doctor, isLoading: isDoctorLoading} = useDoctor(doctorId);
    const {mutate: createAppointment, isPending} = useCreateAppointment();

    // جلب الدوامات من API مستقل
    const {data: schedulesData, isLoading: isSchedulesLoading} =
        useDoctorSchedulesByDoctor(doctorId);
    const schedules = useMemo(
        () => schedulesData?.results ?? [],
        [schedulesData?.results],
    );

    // جلب الحسابات البنكية
    const {data: bankAccountsData, isLoading: isBankAccountsLoading} =
        useBankAccounts();
    const bankAccounts = useMemo(
        () => bankAccountsData?.results ?? [],
        [bankAccountsData?.results],
    );

    // ============================
    // react-hook-form إدارة النموذج
    // ============================
    const {
        control,
        handleSubmit,
        setValue,
        getValues,
        formState: {errors},
    } = useForm<BookingAppointmentFormValues>({
        resolver: zodResolver(bookingAppointmentSchema),
        defaultValues: {
            patient_name: user?.full_name || "",
            patient_phone: user?.phone_number?.replace(/^967/, "") || "",
            patient_age: "",
            patient_gender: (user?.gender as "ذكر" | "أنثى") || "ذكر",
            notes: "",
            schedule_id: undefined as any,
            appointment_date: "",
            payment_receipt: null,
        },
    });

    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [isReceiptProcessing, setIsReceiptProcessing] = useState(false);

    useEffect(
        () => () => {
            void cleanupPaymentReceiptImage(
                getValues("payment_receipt") as PaymentReceiptImage | null,
            );
        },
        [getValues],
    );

    // ============================
    // دوال اختيار الحقول بكفاءة
    // ============================
    const handleSelectSchedule = useCallback(
        (schedId: number) => {
            setValue("schedule_id", schedId, {shouldValidate: true});
            setValue("appointment_date", "", {shouldValidate: true});
        },
        [setValue],
    );

    const handleSelectDate = useCallback(
        (date: string) => {
            setValue("appointment_date", date, {shouldValidate: true});
        },
        [setValue],
    );

    const handleSelectPaymentImage = useCallback(
        (img: PaymentReceiptImage | null) => {
            setValue("payment_receipt", img, {shouldValidate: true});
        },
        [setValue],
    );

    const handleViewAppointments = useCallback(() => {
        setShowSuccessModal(false);
        router.push("/(tabs)/appointments" as any);
    }, [router]);

    const handleGoBack = useCallback(() => {
        setShowSuccessModal(false);
        router.back();
    }, [router]);

    // ============================
    // التحقق والإرسال
    // ============================
    const onSubmit = useCallback(
        (data: BookingAppointmentFormValues) => {
            if (!checkOnline()) return;
            const bookingState = getDoctorBookingState(doctor ?? {});
            if (!bookingState.canBook) {
                toast.error(
                    bookingState.isPaused
                        ? "الحجز متوقف مؤقتًا لهذا الطبيب"
                        : "هذا الطبيب لا يقدم خدمة الحجز الإلكتروني",
                );
                return;
            }
            const schedule = schedules.find(
                (item) => item.schedule_id === data.schedule_id,
            );
            const isDateAvailable = isBookingDateAvailable({
                date: data.appointment_date,
                dayOfWeek: schedule?.day_of_week,
                isScheduleActive: schedule?.status === "active",
                isDoctorAvailable: bookingState.canBook,
            });
            if (!isDateAvailable) {
                setValue("appointment_date", "", {shouldValidate: true});
                toast.error("اختر تاريخاً متاحاً من اليوم حتى اليوم السابع");
                return;
            }
            Keyboard.dismiss();
            createAppointment(
                {
                    patient_name: data.patient_name.trim(),
                    patient_phone: data.patient_phone.trim(),
                    patient_age: Number(data.patient_age),
                    patient_gender: data.patient_gender,
                    appointment_date: data.appointment_date,
                    schedule_id: data.schedule_id,
                    notes: data.notes?.trim() || undefined,
                    payment_receipt: data.payment_receipt || undefined,
                },
                {
                    onSuccess: () => {
                        void cleanupPaymentReceiptImage(
                            getValues("payment_receipt") as PaymentReceiptImage | null,
                        );
                        setShowSuccessModal(true);
                    },
                },
            );
        },
        [checkOnline, createAppointment, doctor, getValues, schedules, setValue],
    );

    const onError = useCallback((formErrors: typeof errors) => {
        Keyboard.dismiss();
        const firstKey = Object.keys(
            formErrors,
        )[0] as keyof BookingAppointmentFormValues;
        if (firstKey && formErrors[firstKey]?.message) {
            toast.error(formErrors[firstKey]!.message as string);
        }
    }, []);

    const bookingFees = useMemo(
        () => getDoctorFees(doctor ?? {}),
        [doctor],
    );

    const imageSource = useMemo(
        () => (doctor ? getDoctorImageSource(doctor) : null),
        [doctor],
    );

    // ============================
    // حالة التحميل
    // ============================
    if (isDoctorLoading || isLoading) {
        return <BookingPageSkeleton />;
    }

    if (!doctor) {
        return (
            <SafeAreaView className="flex-1 bg-background p-5">
                {/* Left Side: Back Arrow Button */}
                <Pressable
                    onPress={() => router.back()}
                    hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
                    className="size-11 items-center justify-center rounded-2xl border border-border bg-card shadow-xs active:bg-muted">
                    <Ionicons
                        name="chevron-back"
                        size={22}
                        color={colors.foreground}
                    />
                </Pressable>
                <View className="flex-1 items-center justify-center">
                    <Text className="font-sans-bold text-lg text-foreground">
                        الطبيب غير متاح
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    if (!isAuthenticated) {
        return (
            <SafeAreaView className="flex-1 bg-background p-5">
                <Pressable
                    onPress={() => router.back()}
                    className="mb-4 size-10 items-center justify-center rounded-full bg-muted active:bg-disabled">
                    <Image
                        source={icons.back}
                        className="size-5"
                        resizeMode="contain"
                        style={{tintColor: colors.foreground}}
                    />
                </Pressable>
                <View className="flex-1 items-center justify-center rounded-3xl border border-border bg-card p-6">
                    <Ionicons
                        name="lock-closed-outline"
                        size={48}
                        color={colors.primary}
                    />
                    <Text className="mt-4 text-center font-sans-bold text-lg text-foreground">
                        يجب تسجيل الدخول أولاً
                    </Text>
                    <Text className="mt-2 text-center font-sans-medium text-sm text-muted-foreground">
                        لحجز موعد يرجى تسجيل الدخول أو إنشاء حساب جديد
                    </Text>

                    {/* زر تسجيل الدخول */}
                    <Pressable
                        onPress={() => router.push("/(auth)/login")}
                        className="mt-5 w-full items-center justify-center rounded-xl bg-primary py-3.5 active:opacity-80">
                        <Text className="text-base font-sans-bold text-primary-foreground">
                            تسجيل الدخول
                        </Text>
                    </Pressable>

                    {/* زر إنشاء حساب جديد */}
                    <Pressable
                        onPress={() => router.push("/(auth)/register")}
                        className="mt-5 w-full items-center justify-center rounded-xl border-2 border-primary bg-transparent py-3.5 active:opacity-80">
                        <Text className="text-base font-sans-bold text-primary">
                            إنشاء حساب جديد
                        </Text>
                    </Pressable>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView
            edges={["top", "left", "right"]}
            className="flex-1 bg-background">
            <ScrollView
                className="flex-1"
                contentContainerStyle={{flexGrow: 1, paddingBottom: 50}}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                nestedScrollEnabled={true}>
                <View className="p-5">
                    {/* ============================
                            الهيدر
                        ============================ */}
                    <View className="mb-4 flex-row items-center justify-between">
                        {/* Left Side: Back Arrow Button */}
                        <Pressable
                            onPress={() => router.back()}
                            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
                            className="size-11 items-center justify-center rounded-2xl border border-border bg-card shadow-xs active:bg-muted">
                            <Ionicons
                                name="chevron-back"
                                size={22}
                                color={colors.foreground}
                            />
                        </Pressable>
                        <Text className="font-sans-bold text-xl text-foreground">
                            حجز موعد
                        </Text>
                        <View className="w-10" />
                    </View>

                    {/* بطاقة الطبيب المصغرة */}
                    <DoctorMiniCard
                        doctor={doctor}
                        imageSource={imageSource}
                        totalFee={bookingFees.totalAmount}
                    />

                    {/* ============================
                            كارت نموذج الحجز
                        ============================ */}
                    <View className="rounded-3xl border border-border bg-card p-5 shadow-sm">
                        <Text
                            className="font-sans-bold text-xl text-foreground"
                            style={{textAlign: "right"}}>
                            بيانات المريض
                        </Text>
                        <Text
                            className="mt-1 font-sans-medium text-xs text-muted-foreground"
                            style={{textAlign: "right"}}>
                            يرجى ملء البيانات التالية لإتمام الحجز
                        </Text>

                        {/* حقول بيانات المريض */}
                        <PatientInfoForm
                            control={control}
                            errors={errors}
                        />

                        {/* اختيار الدوام */}
                        <SchedulePicker
                            schedules={schedules}
                            isLoading={isSchedulesLoading}
                            control={control}
                            onSelectSchedule={handleSelectSchedule}
                            errorMessage={errors.schedule_id?.message}
                        />

                        {/* التقويم لاختيار التاريخ */}
                        <AppointmentCalendar
                            schedules={schedules}
                            control={control}
                            onSelectDate={handleSelectDate}
                            errorMessage={errors.appointment_date?.message}
                            isDoctorAvailable={getDoctorBookingState(doctor).canBook}
                        />

                        {/* الحسابات البنكية */}
                        <BankAccountsSection
                            bankAccounts={bankAccounts}
                            isLoading={isBankAccountsLoading}
                            totalFee={bookingFees.totalAmount}
                        />

                        {/* رفع سند الدفع */}
                        <PaymentReceiptUploader
                            control={control}
                            onSelectImage={handleSelectPaymentImage}
                            errorMessage={errors.payment_receipt?.message}
                            isUploading={isPending}
                            onProcessingChange={setIsReceiptProcessing}
                        />

                        {/* ملاحظات */}
                        <BookingNotesInput control={control} />

                        {/* ملاحظة مهمة حول سند الدفع */}
                        <View className="mt-5 rounded-2xl border border-warning/20 bg-warning-muted p-4">
                            <View className="flex-row-reverse items-start gap-2">
                                <Ionicons
                                    name="warning-outline"
                                    size={20}
                                    color={colors.warning}
                                />
                                <View className="flex-1">
                                    <Text
                                        className="font-sans-bold text-sm text-warning"
                                        style={{textAlign: "right"}}>
                                        تنبيه مهم
                                    </Text>
                                    <Text
                                        className="mt-1 font-sans-medium text-xs leading-6 text-warning"
                                        style={{textAlign: "right"}}>
                                        • حافظ على سند الدفع وأحضره معك عند
                                        مراجعة الطبيب{"\n"}• اذا كان موعدك
                                        ساخداكثر من يومين سيتم مراجعة طلبك قبل
                                        الموعد بيوم و سيتم ارسال لك اشعار وأحضره
                                        معك عند {"\n"}• في حالة إلغاء الحجز أو
                                        عدم الحضور، يمكنك إعادة التسجيل أو إحضار
                                        السند لاسترجاع المبلغ
                                    </Text>
                                </View>
                            </View>
                        </View>

                        {/* ملخص الرسوم */}
                        <FeesSummary
                            doctorFee={bookingFees.consultationFee}
                            discountAmount={bookingFees.discountAmount}
                            totalAmount={bookingFees.totalAmount}
                        />

                        {/* زر تأكيد الحجز */}
                        <Pressable
                            onPress={handleSubmit(onSubmit, onError)}
                            disabled={isPending || isReceiptProcessing}
                            className={`mt-6 h-14 items-center justify-center rounded-2xl shadow-md ${
                                isPending || isReceiptProcessing ? "bg-disabled" : "bg-secondary"
                            } active:opacity-90`}>
                            {isPending || isReceiptProcessing ? (
                                <ActivityIndicator
                                    size="small"
                                    color={colors.secondaryForeground}
                                />
                            ) : (
                                <Text className="font-sans-bold text-base text-secondary-foreground">
                                    تأكيد الحجز
                                </Text>
                            )}
                        </Pressable>
                    </View>
                </View>
            </ScrollView>

            {/* مودال النجاح */}
            <SuccessModal
                visible={showSuccessModal}
                onViewAppointments={handleViewAppointments}
                onGoBack={handleGoBack}
            />
        </SafeAreaView>
    );
};

export default AppointmentBookingScreen;
