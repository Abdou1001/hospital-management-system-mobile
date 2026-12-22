import * as Notifications from "expo-notifications";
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
import {isAxiosError} from "axios";
import {clearAccountSession} from "@/services/auth/clearAccountSession";
import OfflineWarningBanner from "@/components/shared/OfflineWarningBanner";
import OfflineActionModal from "@/components/shared/OfflineActionModal";

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

const AppContent = () => {
    const { data: user, isLoading, error } = useCurrentUser();
    const queryClient = useQueryClient();

    const setUser = useAuthStore((state) => state.setUser);
    const setLoading = useAuthStore((state) => state.setLoading);
    const unauthorized = isAxiosError(error) && error.response?.status === 401;

    useEffect(() => {
        const unsubscribe = initNetworkMonitoring();
        initDatabase();

        return () => {
            unsubscribe();
        };
    }, []);

    useEffect(() => {
        if (unauthorized && getIsOnline()) {
            if (useAuthStore.getState().user) void clearAccountSession(queryClient);
            else useAuthStore.getState().clearUser();
            return;
        }
        if (user && !unauthorized) {
            setUser(user);
        }

        setLoading(isLoading);
    }, [user, isLoading, unauthorized, queryClient, setUser, setLoading]);

    const accountId = user?.user_id;
    useEffect(() => {
        if (accountId && !unauthorized) void registerForPushNotificationsAsync();
    }, [accountId, unauthorized]);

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
