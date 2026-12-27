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
import { initNetworkMonitoring, useNetworkStore } from "@/store/network.store";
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

    const isOnline = useNetworkStore((state) => state.isOnline);

    useEffect(() => {
        let cancelled = false;

        const synchronizeSessionAndDevice = async () => {
            setLoading(isLoading);

            if (unauthorized && isOnline) {
                if (useAuthStore.getState().user) {
                    await clearAccountSession(queryClient);
                } else {
                    useAuthStore.getState().clearUser();
                }

                if (!cancelled) {
                    // Guests still need an anonymous device id to read and
                    // hide public system notifications. Do not request push
                    // permission just to browse the notification center.
                    await registerForPushNotificationsAsync({requestPermission: false});
                }
                return;
            }

            if (user && !unauthorized) setUser(user);

            if (!cancelled && isOnline && !isLoading && !error) {
                await registerForPushNotificationsAsync({
                    requestPermission: Boolean(user),
                });
            }
        };

        void synchronizeSessionAndDevice();
        return () => {
            cancelled = true;
        };
    }, [
        user,
        isLoading,
        error,
        unauthorized,
        isOnline,
        queryClient,
        setUser,
        setLoading,
    ]);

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
