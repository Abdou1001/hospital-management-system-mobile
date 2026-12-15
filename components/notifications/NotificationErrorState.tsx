import React from "react";
import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSemanticColors } from "@/constants/semantic-colors";

interface NotificationErrorStateProps {
    onRetry: () => void;
    isRetrying?: boolean;
    errorMessage?: string;
}

const NotificationErrorState: React.FC<NotificationErrorStateProps> = ({
    onRetry,
    isRetrying = false,
    errorMessage,
}) => {
    const colors = useSemanticColors();

    return (
        <View className="mt-6 items-center justify-center rounded-3xl border border-error bg-error-muted p-8">
            {/* Error Icon */}
            <View className="size-20 rounded-full bg-error-muted border-2 border-error items-center justify-center mb-4">
                <Ionicons
                    name="alert-circle-outline"
                    size={38}
                    color={colors.error}
                />
            </View>

            {/* Error Title */}
            <Text className="text-center font-sans-bold text-lg text-error">
                تعذر تحميل الإشعارات
            </Text>

            {/* Error Message */}
            <Text className="mt-2 text-center font-sans-medium text-xs text-muted-foreground max-w-xs leading-5">
                {errorMessage ||
                    "حدث خطأ أثناء جلب قائمة الإشعارات من الخادم. يرجى التحقق من اتصال الإنترنت وإعادة المحاولة."}
            </Text>

            {/* Retry Button */}
            <Pressable
                onPress={onRetry}
                disabled={isRetrying}
                className="mt-6 flex-row items-center gap-2 rounded-2xl bg-error px-6 py-3 active:opacity-80">
                {isRetrying ? (
                    <ActivityIndicator size="small" color={colors.primaryForeground} />
                ) : (
                    <Ionicons name="refresh-outline" size={18} color={colors.primaryForeground} />
                )}
                <Text className="font-sans-bold text-xs text-primary-foreground">
                    {isRetrying ? "جارٍ المحاولة..." : "إعادة المحاولة"}
                </Text>
            </Pressable>
        </View>
    );
};

export default NotificationErrorState;
