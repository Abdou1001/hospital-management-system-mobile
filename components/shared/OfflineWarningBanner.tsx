import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNetworkStatus } from "@/hooks/shared/useNetworkStatus";
import { useSemanticColors } from "@/constants/semantic-colors";

interface OfflineWarningBannerProps {
    className?: string;
}

export const OfflineWarningBanner: React.FC<OfflineWarningBannerProps> = ({
    className = "",
}) => {
    const { isOnline, status } = useNetworkStatus();
    const colors = useSemanticColors();
    const insets = useSafeAreaInsets();

    if (isOnline || status !== "offline") {
        return null;
    }

    return (
        <View
            style={{ paddingTop: Math.max(insets.top, 6) }}
            className={`w-full pb-2 px-4 flex-row-reverse items-center justify-center gap-2 border-b border-border bg-muted z-50 ${className}`}>
            <Ionicons
                name="cloud-offline-outline"
                size={16}
                color={colors.mutedForeground}
            />
            <Text className="text-xs font-sans-medium text-muted-foreground">
                لا يوجد اتصال بالإنترنت
            </Text>
        </View>
    );
};

export default OfflineWarningBanner;

