import { Ionicons } from "@expo/vector-icons";
import {useSemanticColors} from "@/constants/semantic-colors";
import * as ImagePicker from "expo-image-picker";
import {
    cleanupPaymentReceiptImage,
    PaymentReceiptImage,
    PaymentReceiptImageError,
    processPaymentReceiptImage,
} from "@/utils/paymentReceiptImage";
import React, { memo, useCallback, useState } from "react";
import { Control, useWatch } from "react-hook-form";
import { ActivityIndicator, Alert, Pressable, Text, View } from "react-native";
import { StyledImage } from "@/components/shared/AppImage";
import { useNetworkStore } from "@/store/network.store";
import { BookingAppointmentFormValues } from "@/validation/appointments/schemas/booking-appointment.schema";

interface PaymentReceiptUploaderProps {
    control: Control<BookingAppointmentFormValues>;
    onSelectImage: (
        img: PaymentReceiptImage | null
    ) => void;
    errorMessage?: string;
    isUploading?: boolean;
    onProcessingChange?: (isProcessing: boolean) => void;
    isDark?: boolean;
}

const PaymentReceiptUploader: React.FC<PaymentReceiptUploaderProps> = ({
    control,
    onSelectImage,
    errorMessage,
    isUploading = false,
    onProcessingChange,
}) => {
    const colors = useSemanticColors();
    const isOnline = useNetworkStore((state) => state.isOnline);
    const [isProcessing, setIsProcessing] = useState(false);
    const paymentImage = useWatch({
        control,
        name: "payment_receipt",
    });

    const processSelectedImage = useCallback(async (asset: ImagePicker.ImagePickerAsset) => {
        setIsProcessing(true);
        onProcessingChange?.(true);

        try {
            const processedImage = await processPaymentReceiptImage(asset);
            await cleanupPaymentReceiptImage(paymentImage as PaymentReceiptImage | null);
            onSelectImage(processedImage);
        } catch (error) {
            if (error instanceof PaymentReceiptImageError) {
                Alert.alert("تعذر معالجة الصورة", error.message);
            } else {
                Alert.alert("تعذر معالجة الصورة", "اختر صورة أخرى أو التقط صورة بالكاميرا.");
            }
        } finally {
            setIsProcessing(false);
            onProcessingChange?.(false);
        }
    }, [onProcessingChange, onSelectImage, paymentImage]);

    const pickImage = useCallback(async () => {
        try {
            const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (!permission.granted) {
                Alert.alert("إذن الصور مطلوب", "اسمح للتطبيق بالوصول إلى الصور لاختيار سند الدفع.");
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: false,
                quality: 1,
            });

            if (!result.canceled && result.assets[0]) {
                await processSelectedImage(result.assets[0]);
            }
        } catch {
            Alert.alert("تعذر اختيار الصورة", "حاول اختيار صورة أخرى أو التقطها بالكاميرا.");
        }
    }, [processSelectedImage]);

    const takePhoto = useCallback(async () => {
        try {
            const permission = await ImagePicker.requestCameraPermissionsAsync();
            if (!permission.granted) {
                Alert.alert("إذن الكاميرا مطلوب", "اسمح للتطبيق باستخدام الكاميرا لالتقاط سند الدفع.");
                return;
            }

            const result = await ImagePicker.launchCameraAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: false,
                quality: 1,
            });

            if (!result.canceled && result.assets[0]) {
                await processSelectedImage(result.assets[0]);
            }
        } catch {
            Alert.alert("تعذر فتح الكاميرا", "حاول التقاط الصورة مرة أخرى أو اخترها من المعرض.");
        }
    }, [processSelectedImage]);

    const chooseImageSource = useCallback(() => {
        Alert.alert("إرفاق سند الدفع", "اختر صورة من المعرض أو التقطها بالكاميرا.", [
            { text: "التقط بالكاميرا", onPress: () => void takePhoto() },
            { text: "اختر من المعرض", onPress: () => void pickImage() },
            { text: "إلغاء", style: "cancel" },
        ]);
    }, [pickImage, takePhoto]);

    const removeImage = useCallback(async () => {
        await cleanupPaymentReceiptImage(paymentImage as PaymentReceiptImage | null);
        onSelectImage(null);
    }, [onSelectImage, paymentImage]);

    return (
        <View className="mt-5">
            <Text
                className="mb-2 font-sans-bold text-sm text-foreground"
                style={{ textAlign: "right" }}>
                سند الدفع (إلزامي)
            </Text>

            <Text
                className="mb-3 font-sans-medium text-xs leading-5 text-muted-foreground"
                style={{ textAlign: "right" }}>
                ارفع صورة سند الدفع بعد التحويل
            </Text>

            {isProcessing ? (
                <View className="w-full items-center justify-center rounded-2xl border-2 border-dashed border-primary bg-primary-muted py-8">
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text className="mt-3 font-sans-bold text-sm text-foreground">
                        جارٍ معالجة الصورة...
                    </Text>
                    <Text className="mt-1 font-sans-medium text-xs text-muted-foreground">
                        يتم تحويل السند إلى JPEG وتجهيزه للإرسال
                    </Text>
                </View>
            ) : paymentImage ? (
                <View className="relative">
                    <StyledImage
                        source={isOnline ? { uri: paymentImage.uri } : null}
                        className="w-full rounded-2xl"
                        style={{
                            height: undefined,
                            aspectRatio: undefined,
                            minHeight: 250,
                        }}
                        contentFit="contain"
                        cachePolicy="none"
                        transition={0}
                        recyclingKey={isOnline ? paymentImage.uri : null}
                    />
                    <Pressable
                        onPress={() => void removeImage()}
                        disabled={isUploading}
                        className="absolute left-2 top-2 size-8 items-center justify-center rounded-full bg-error shadow-lg">
                        <Ionicons name="close" size={18} color={colors.primaryForeground} />
                    </Pressable>
                    <View className={`absolute bottom-2 right-2 flex-row-reverse items-center gap-1 rounded-full px-3 py-1 ${
                        isUploading ? "bg-primary" : "bg-success"
                    }`}>
                        <Ionicons
                            name={isUploading ? "cloud-upload-outline" : "checkmark-circle"}
                            size={14}
                            color={colors.primaryForeground}
                        />
                        <Text className="font-sans-bold text-xs text-primary-foreground">
                            {isUploading ? "جارٍ رفع السند" : "تم اختيار السند"}
                        </Text>
                    </View>
                </View>
            ) : (
                <Pressable
                    onPress={chooseImageSource}
                    className={`w-full items-center justify-center rounded-2xl border-2 border-dashed py-8 ${
                        errorMessage
                            ? "border-error bg-error-muted/20"
                            : "border-border bg-muted"
                    }`}>
                    <View className="mb-3 size-14 items-center justify-center rounded-full bg-primary-muted">
                        <Ionicons
                            name="cloud-upload-outline"
                            size={28}
                            color={colors.primary}
                        />
                    </View>
                    <Text className="font-sans-bold text-sm text-foreground">
                        اضغط لرفع صورة سند الدفع
                    </Text>
                    <Text className="mt-1 font-sans-medium text-xs text-muted-foreground">
                        تُحوَّل صور الهاتف تلقائياً إلى JPEG
                    </Text>
                </Pressable>
            )}

            {errorMessage ? (
                <Text
                    className="mt-1 font-sans-medium text-xs text-error"
                    style={{ textAlign: "right" }}>
                    {errorMessage}
                </Text>
            ) : null}
        </View>
    );
};

export default memo(PaymentReceiptUploader);
