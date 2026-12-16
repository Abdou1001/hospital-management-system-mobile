import { Stack } from "expo-router";
import React, { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { View } from "react-native";
import Toast from "react-native-toast-message";
import { toastConfig } from "@/components/ui/ToastConfig";
import { useCurrentUser } from "@/hooks/auth/useCurrentUser";
import { useAuthStore } from "@/store/auth.store";
import { registerForPushNotificationsAsync } from "@/services/notifications/registerForPushNotifications";
import { initNetworkMonitoring, getIsOnline } from "@/store/network.store";
import { initDatabase } from "@/services/database/sqlite";
import { clearCachedUserOffline } from "@/services/auth/offlineAuth";
import { useNotificationStore } from "@/store/notification.store";
import OfflineWarningBanner from "@/components/shared/OfflineWarningBanner";
import OfflineActionModal from "@/components/shared/OfflineActionModal";

const AppContent = () => {
    const { data: user, isLoading, isError } = useCurrentUser();
    const queryClient = useQueryClient();

    const setUser = useAuthStore((state) => state.setUser);
    const setLoading = useAuthStore((state) => state.setLoading);
    const clearUser = useAuthStore((state) => state.clearUser);
    const clearNotifications = useNotificationStore((state) => state.clearAllNotifications);

    useEffect(() => {
        const unsubscribe = initNetworkMonitoring();
        initDatabase();

        return () => {
            unsubscribe();
        };
    }, []);

    useEffect(() => {
        if (user) {
            setUser(user);
            registerForPushNotificationsAsync();
        }

        // Only clear user on actual server auth error when ONLINE
        if (isError && getIsOnline()) {
            queryClient.cancelQueries();
            queryClient.removeQueries({ predicate: (query) => !String(query.queryKey[0]).startsWith("get-") && query.queryKey[0] !== "doctors" && query.queryKey[0] !== "departments" && query.queryKey[0] !== "ads" });
            clearUser();
            clearNotifications();
            void clearCachedUserOffline();
        }

        setLoading(isLoading);
    }, [user, isLoading, isError, queryClient, setUser, setLoading, clearUser, clearNotifications]);

    return (
        <View className="flex-1 relative">
            <OfflineWarningBanner />
            <Stack
                initialRouteName="(tabs)"
                screenOptions={{
                    headerShown: false,
                }}>
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="(auth)" options={{ headerShown: false }} />
                <Stack.Screen name="(reception)" options={{ headerShown: false }} />
            </Stack>
            <OfflineActionModal />
            <Toast config={toastConfig} />
        </View>
    );
};

export default AppContent;
