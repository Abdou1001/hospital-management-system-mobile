import { Stack } from "expo-router";
import React, { useEffect } from "react";
import { View } from "react-native";
import Toast from "react-native-toast-message";
import { toastConfig } from "@/components/ui/ToastConfig";
import { useCurrentUser } from "@/hooks/auth/useCurrentUser";
import { useAuthStore } from "@/store/auth.store";
import { useThemeStore } from "../theme.store";
import { registerForPushNotificationsAsync } from "@/services/notifications/registerForPushNotifications";
import { initNetworkMonitoring, getIsOnline } from "@/store/network.store";
import { initDatabase } from "@/services/database/sqlite";
import {
    getCachedUserOffline,
    saveCachedUserOffline,
    clearCachedUserOffline,
} from "@/services/auth/offlineAuth";
import OfflineWarningBanner from "@/components/shared/OfflineWarningBanner";
import OfflineActionModal from "@/components/shared/OfflineActionModal";

const AppContent = () => {
    const { data: user, isLoading, isError } = useCurrentUser();
    const { isDark } = useThemeStore();

    const setUser = useAuthStore((state) => state.setUser);
    const setLoading = useAuthStore((state) => state.setLoading);
    const clearUser = useAuthStore((state) => state.clearUser);

    useEffect(() => {
        const unsubscribe = initNetworkMonitoring();
        initDatabase();

        // Restore cached user for offline browsing if available
        getCachedUserOffline().then((cachedUser) => {
            if (cachedUser && !useAuthStore.getState().user) {
                setUser(cachedUser);
            }
        });

        return () => {
            unsubscribe();
        };
    }, []);

    useEffect(() => {
        if (user) {
            setUser(user);
            saveCachedUserOffline(user);
            registerForPushNotificationsAsync();
        }

        // Only clear user on actual server auth error when ONLINE
        if (isError && getIsOnline()) {
            const currentUserId = useAuthStore.getState().user?.user_id;
            clearUser();
            clearCachedUserOffline(currentUserId);
        }

        setLoading(isLoading);
    }, [user, isLoading, isError]);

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
