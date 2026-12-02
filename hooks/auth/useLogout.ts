import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { logout } from "@/api/auth.api";
import { useAuth } from "@/hooks/auth/useAuth";
import { toast } from "@/lib/toast";
import { clearCachedUserOffline } from "@/services/auth/offlineAuth";
import { useNotificationStore } from "@/store/notification.store";

export const useLogout = () => {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { clearUser } = useAuth();
    const clearNotifications = useNotificationStore((state) => state.clearAllNotifications);

    const clearSession = async () => {
        await queryClient.cancelQueries();
        queryClient.clear();
        clearNotifications();
        clearUser();
        await clearCachedUserOffline();
    };

    return useMutation({
        mutationFn: logout,

        async onSuccess(data) {
            await clearSession();
            toast.success(data?.message || "تم تسجيل الخروج بنجاح");
            router.replace("/(tabs)");
        },

        async onError(error: any) {
            // If offline, request was blocked and modal was shown; do not clear session
            if (error?.isOfflineBlocked) {
                return;
            }

            // Even if server error occurs while online, clear local session
            await clearSession();
            toast.info("تم تسجيل الخروج محلياً");
        },
    });
};


