import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNetworkStatus } from "@/hooks/shared/useNetworkStatus";
import { useThemeStore } from "@/store/theme.store";

interface OfflineWarningBannerProps {
    className?: string;
}

export const OfflineWarningBanner: React.FC<OfflineWarningBannerProps> = ({
    className = "",
}) => {
    const { isOnline, status } = useNetworkStatus();
    const { isDark } = useThemeStore();
    const insets = useSafeAreaInsets();

    if (isOnline || status !== "offline") {
        return null;
    }

    return (
        <View
            style={{ paddingTop: Math.max(insets.top, 6) }}
            className={`w-full pb-2 px-4 flex-row-reverse items-center justify-center gap-2 border-b z-50 ${
                isDark
                    ? "bg-slate-800 border-slate-700"
                    : "bg-slate-200 border-slate-300"
            } ${className}`}>
            <Ionicons
                name="cloud-offline-outline"
                size={16}
                color={isDark ? "#94a3b8" : "#64748b"}
            />
            <Text
                className={`text-xs font-sans-medium ${
                    isDark ? "text-slate-300" : "text-slate-700"
                }`}>
                لا يوجد اتصال بالإنترنت
            </Text>
        </View>
    );
};

export default OfflineWarningBanner;

