import React, { memo } from "react";
import { Text, View } from "react-native";
import CachedImage from "@/components/shared/CachedImage";
import {getDoctorFallbackImage, getDoctorImageSource} from "@/utils/doctorImage";

interface DoctorMiniCardProps {
    doctor: any;
    totalFee: number;
    isDark?: boolean;
}

const DoctorMiniCard: React.FC<DoctorMiniCardProps> = ({
    doctor,
    totalFee,
}) => {
    const imageSource = getDoctorImageSource(doctor);
    return (
        <View className="mb-5 flex-row-reverse items-center gap-3 rounded-2xl border border-border bg-card p-3">
            <View className="h-16 w-14 overflow-hidden rounded-xl bg-muted">
                <CachedImage
                    source={imageSource}
                    fallbackSource={getDoctorFallbackImage(doctor)}
                    cacheKey={`doctor:${doctor.doctor_id}:${doctor.image_updated_at || doctor.updated_at || doctor.path_image || doctor.gender || "default"}`}
                    contentFit="cover"
                    className="size-full"
                />
            </View>
            <View className="flex-1">
                <Text className="text-right font-sans-bold text-base text-foreground">
                    {doctor.full_name}
                </Text>
                <Text className="mt-0.5 text-right font-sans-medium text-xs text-muted-foreground">
                    الرسوم الإجمالية: <Text className="font-sans-bold text-success">{totalFee} ر.ي</Text>
                </Text>
            </View>
            <View className="rounded-full bg-success-muted px-2.5 py-1">
                <Text className="font-sans-bold text-xs text-success">
                    متاح
                </Text>
            </View>
        </View>
    );
};

export default memo(DoctorMiniCard);
