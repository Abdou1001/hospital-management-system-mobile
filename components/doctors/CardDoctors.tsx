import images from "@/constants/images";
import CachedImage from "@/components/shared/CachedImage";
import { useRouter } from "expo-router";
import {getDoctorBookingState} from "@/utils/doctorBooking";
import { ImageSourcePropType, Pressable, Text, View } from "react-native";

export interface DoctorData {
    doctor_id: string | number;
    full_name: string;
    gender: "ذكر" | "أنثى" | string;
    bio?: string | null;
    path_image?: string | null;
    education?: string | null;
    years_exper?: number | null;
    consultation_fee?: number | null;
    phone_number?: string | null;
    email?: string | null;
    notes?: string | null;
    status?: string;
    is_active?: boolean | number | "active" | "inactive" | null;
    is_booking_open?: boolean | null;
    is_hidden?: boolean;
    doctor_department?: any[];
}

export interface CardDoctorProps {
    doctor: DoctorData;
    departments?: string[];

    onPress?: () => void;
    onBookPress?: () => void;
    onReadMorePress?: () => void;

    className?: string;
    readOnly?: boolean;
}

const getDoctorImage = (doctor: DoctorData): ImageSourcePropType => {
    // إذا كانت صورة الطبيب موجودة
    if (doctor.path_image && doctor.path_image.trim().length > 0) {
        return {
            uri: doctor.path_image,
        };
    }

    // صورة احتياطية حسب الجنس
    if (doctor.gender === "أنثى") {
        return images.femaleDoctor;
    }

    return images.maleDoctor;
};

const CardDoctors = ({
    doctor,
    departments = [],
    onPress,
    onBookPress,
    onReadMorePress,
    className = "",
    readOnly = false,
}: CardDoctorProps) => {
    const router = useRouter();

    // الضغط على الكارد
    const handlePress = () => {
        if (onPress) {
            onPress();
            return;
        }

        router.push(`/doctor/${doctor.doctor_id}` as any);
    };

    // حجز موعد
    const handleBookPress = () => {
        if (onBookPress) {
            onBookPress();
            return;
        }

        router.push(`/doctor/${doctor.doctor_id}/appointment` as any);
    };

    // قراءة المزيد
    const handleReadMorePress = () => {
        if (onReadMorePress) {
            onReadMorePress();
            return;
        }

        router.push(`/doctor/${doctor.doctor_id}` as any);
    };

    const imageSource = getDoctorImage(doctor);
    const bookingState = getDoctorBookingState(doctor);

    const bio = doctor.bio?.trim() || "لا توجد نبذة عن الطبيب";

    // عرض جزء مختصر من الـ bio
    const shortBio = bio.length > 70 ? `${bio.substring(0, 70)}...` : bio;

    return (
        <Pressable
            onPress={handlePress}
            className={`
                w-full
                overflow-hidden
                rounded-3xl
                border
                p-3
                shadow-sm
                border-border
                bg-card
                ${className}
            `}>
            {/* الجزء العلوي */}
            <View className="flex-row-reverse">
                {/* صورة الطبيب */}
                <View
                    className={`
                        h-32
                        w-28
                        overflow-hidden
                        rounded-2xl
                        bg-muted
                    `}>
                    <CachedImage
                        source={imageSource}
                        cacheKey={`doctor:${doctor.doctor_id}:${(doctor as any).image_updated_at || (doctor as any).updated_at || doctor.path_image || doctor.gender}`}
                        fallbackSource={doctor.gender === "أنثى" ? images.femaleDoctor : images.maleDoctor}
                        contentFit="cover"
                        className="size-full"
                    />
                </View>

                {/* معلومات الطبيب */}
                <View className="mr-3 flex-1">
                    {/* الاسم */}
                    <Text
                        numberOfLines={1}
                        className={`
                            text-right
                            text-lg
                            font-sans-bold
                            text-foreground
                        `}>
                        {doctor.full_name}
                    </Text>

                    {/* التخصصات */}
                    <View className="mt-2 w-full flex-row-reverse flex-wrap gap-2">
                        {departments.length > 0 ? (
                            departments.map((department, index) => (
                                <View
                                    key={`${department}-${index}`}
                                    className={`
                                            rounded-full
                                            px-3
                                            py-1.5
                                            bg-primary-muted
                                        `}>
                                    <Text
                                        className={`
                                                text-xs
                                                font-sans-semibold
                                                text-primary
                                            `}>
                                        {department}
                                    </Text>
                                </View>
                            ))
                        ) : (
                            <View
                                className={`
                                    items-center
                                    justify-center
                                    rounded-full
                                    px-3
                                    py-1.5
                                    bg-muted
                                `}>
                                <Text
                                    className={`
                                        text-xs
                                        font-sans-medium
                                        text-muted-foreground
                                    `}>
                                    لا يوجد تخصص
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* Bio */}
                    <Text
                        numberOfLines={3}
                        className={`
                            mt-3
                            text-right
                            text-sm
                            font-sans-medium
                            leading-5
                            text-muted-foreground
                        `}>
                        {shortBio}
                    </Text>
                </View>
            </View>

            {/* الأزرار */}
            {!readOnly && <View className="mt-5 flex-row-reverse gap-4">
                {/* Primary Button - حجز موعد */}
                {bookingState.supportsOnlineBooking && (
                    <Pressable
                        disabled={!bookingState.canBook}
                        onPress={(event) => {
                            if (!bookingState.canBook) return;
                            event.stopPropagation();
                            handleBookPress();
                        }}
                        className={`
                        flex-1
                        items-center
                        justify-center
                        rounded-xl
                        py-3
                        ${bookingState.canBook ? "bg-secondary" : "bg-disabled"}
                    `}>
                        <Text
                            className={`
                            text-sm
                            font-sans-bold
                            ${bookingState.canBook ? "text-secondary-foreground" : "text-disabled-foreground"}
                        `}>
                            {bookingState.canBook
                                ? "حجز موعد"
                                : "الحجز متوقف مؤقتًا"}
                        </Text>
                    </Pressable>)}

                {/* Secondary Button - اقرأ المزيد */}
                <Pressable
                    onPress={(event) => {
                        event.stopPropagation();
                        handleReadMorePress();
                    }}
                    className={`
                        flex-1
                        items-center
                        justify-center
                        rounded-xl
                        border
                        py-3
                        border-primary bg-transparent
                    `}>
                    <Text
                        className={`
                            text-sm
                            font-sans-bold
                            text-primary
                        `}>
                        اقرأ المزيد
                    </Text>
                </Pressable>
            </View>}
        </Pressable>
    );
};

export default CardDoctors;
