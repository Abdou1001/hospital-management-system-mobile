import {useMutation, useQueryClient} from "@tanstack/react-query";
import {useRouter} from "expo-router";
import {logout} from "@/api/auth.api";
import {toast} from "@/lib/toast";
import {clearAccountSession} from "@/services/auth/clearAccountSession";
import {detachCurrentDevice} from "@/services/notifications/registerForPushNotifications";
import {getIsOnline} from "@/store/network.store";

export const useLogout = () => {
    const router = useRouter();
    const queryClient = useQueryClient();

    return useMutation({
        networkMode: "always",
        retry: false,
        mutationFn: async () => {
            if (getIsOnline()) {
                // A device-service outage must not prevent clearing the login cookie.
                await detachCurrentDevice().catch(() => {
                    toast.info("تعذر إلغاء ربط الإشعارات، يمكنك تعطيلها من إعدادات الجهاز.");
                });
            }
            return logout();
        },
        async onSuccess(data) {
            await clearAccountSession(queryClient);
            toast.success(data?.message || "تم تسجيل الخروج بنجاح");
            if (router.canDismiss()) router.dismissAll();
            router.replace("/(tabs)");
        },
        onError() {
            // An HttpOnly cookie can only be cleared by the server.
            toast.error("لم نتمكن من تأكيد تسجيل الخروج. تحقق من الاتصال وأعد المحاولة.");
        },
    });
};
