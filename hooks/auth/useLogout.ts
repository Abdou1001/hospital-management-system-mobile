import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { logout } from "@/api/auth.api";
import { useAuth } from "@/hooks/auth/useAuth";
import { toast } from "@/lib/toast";
import { clearCachedUserOffline } from "@/services/auth/offlineAuth";

export const useLogout = () => {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { user, clearUser } = useAuth();

    return useMutation({
        mutationFn: logout,

        onSuccess(data) {
            const userId = user?.user_id;
            clearUser();
            clearCachedUserOffline(userId);
            queryClient.removeQueries({ queryKey: ["current-user"] });
            queryClient.removeQueries({ queryKey: ["my-appointments"] });
            queryClient.removeQueries({ queryKey: ["notifications"] });
            toast.success(data?.message || "تم تسجيل الخروج بنجاح");
            router.replace("/(tabs)");
        },

        onError(error: any) {
            // If offline, request was blocked and modal was shown; do not clear session
            if (error?.isOfflineBlocked) {
                return;
            }

            // Even if server error occurs while online, clear local session
            const userId = user?.user_id;
            clearUser();
            clearCachedUserOffline(userId);
            queryClient.removeQueries({ queryKey: ["current-user"] });
            queryClient.removeQueries({ queryKey: ["my-appointments"] });
            queryClient.removeQueries({ queryKey: ["notifications"] });
            toast.info("تم تسجيل الخروج محلياً");
        },
    });
};


