import React from "react";
import { Pressable, Text, View } from "react-native";
import { DoctorDetailsSkeleton } from "@/components/skeletons/DoctorDetailsSkeleton";
import DoctorDetailsContent from "@/components/doctors/DoctorDetailsContent";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import { styled } from "nativewind";
import { useDoctor } from "@/hooks/doctors/useDoctor";
import { Ionicons } from "@expo/vector-icons";
import {getDoctorBookingState} from "@/utils/doctorBooking";
import {useSemanticColors} from "@/constants/semantic-colors";

const SafeAreaView = styled(RNSafeAreaView);

const DoctorDetailsScreen = () => {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const colors = useSemanticColors();
    const { data: doctor, isLoading } = useDoctor(Number(id));

    if (isLoading) return <DoctorDetailsSkeleton />;
    if (!doctor || doctor.is_hidden) return <SafeAreaView className="flex-1 bg-background p-5"><Pressable onPress={() => router.back()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} className="size-11 items-center justify-center rounded-2xl border border-border bg-card shadow-xs active:bg-muted"><Ionicons name="chevron-back" size={22} color={colors.foreground} /></Pressable><View className="flex-1 items-center justify-center rounded-3xl border border-border bg-card p-6"><Text className="text-center font-sans-bold text-lg text-primary">هذا الطبيب غير متاح</Text><Text className="mt-2 text-center font-sans-medium text-sm text-muted-foreground">عذراً، هذا الطبيب غير متوفر حالياً في التطبيق.</Text><Pressable onPress={() => router.back()} className="mt-6 rounded-xl bg-primary px-6 py-3"><Text className="font-sans-bold text-sm text-primary-foreground">العودة للخلف</Text></Pressable></View></SafeAreaView>;
    const bookingState = getDoctorBookingState(doctor);
    return <DoctorDetailsContent doctor={doctor} onBack={() => router.back()} showAction={bookingState.supportsOnlineBooking} actionDisabled={!bookingState.canBook} actionLabel={bookingState.canBook ? "حجز موعد" : "الحجز متوقف مؤقتًا"} actionClassName="bg-secondary" actionTextClassName={bookingState.canBook ? "text-secondary-foreground" : "text-disabled-foreground"} onActionPress={() => { if (bookingState.canBook) router.push(`/doctor/${doctor.doctor_id}/appointment` as any); }} />;
};

export default DoctorDetailsScreen;
