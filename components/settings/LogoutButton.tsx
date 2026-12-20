import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { ActivityIndicator, Alert, Pressable, Text, View } from "react-native";
import { useLogout } from "@/hooks/auth/useLogout";
import { useOnlineGuard } from "@/hooks/shared/useOnlineGuard";
import { useSemanticColors } from "@/constants/semantic-colors";

const LogoutButton = () => {
    const { mutate: logoutMutate, isPending } = useLogout();
    const { checkOnline } = useOnlineGuard();
    const colors = useSemanticColors();

    const handleConfirmLogout = () => {
        if (!checkOnline()) return;

        Alert.alert(
            "تسجيل الخروج",
            "هل أنت متأكد من رغبتك في تسجيل الخروج من التطبيق؟",
            [
                { text: "إلغاء", style: "cancel" },
                {
                    text: "تسجيل الخروج",
                    style: "destructive",
                    onPress: () => logoutMutate(),
                },
            ]
        );
    };

    return (
        <View className="mt-2 mb-3">
            <Pressable
                disabled={isPending}
                onPress={handleConfirmLogout}
                className={`w-full h-14 rounded-2xl bg-error-muted border border-error flex-row-reverse items-center justify-center gap-2 ${
                    isPending ? "opacity-60" : "active:opacity-80"
                }`}>
                {isPending ? (
                    <ActivityIndicator size="small" color={colors.error} />
                ) : (
                    <>
                        <Ionicons name="log-out-outline" size={20} color={colors.error} />
                        <Text className="font-sans-bold text-base text-error">
                            تسجيل الخروج
                        </Text>
                    </>
                )}
            </Pressable>
        </View>
    );
};

export default LogoutButton;
