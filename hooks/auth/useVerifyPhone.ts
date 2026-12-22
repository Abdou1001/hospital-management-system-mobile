import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { verifyPhone } from "@/api/auth.api";
import {useAuth} from "@/hooks/auth/useAuth";
import {clearAccountSession} from "@/services/auth/clearAccountSession";
import { toast } from "@/lib/toast";

export const useVerifyPhone = () => {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { setUser } = useAuth();

    return useMutation({
        mutationFn: verifyPhone,

        async onSuccess(data) {
            const userData = data?.results || data?.user;
            if (userData) {
                await clearAccountSession(queryClient);
                queryClient.setQueryData(["current-user"], userData);
                setUser(userData);
            }
            toast.success(data?.message || "تم تأكيد رقم الهاتف وتفعيل الحساب بنجاح");
            router.replace("/(tabs)");
        },

        onError(error: any) {
            const serverErrors = error?.response?.data?.errors;
            const serverMsg = error?.response?.data?.message;

            if (Array.isArray(serverErrors) && serverErrors.length > 0) {
                serverErrors.forEach((err: any) => {
                    toast.error(typeof err === "string" ? err : err.message || err.msg);
                });
            } else if (serverMsg) {
                toast.error(serverMsg);
            } else {
                toast.error("رمز التحقق غير صحيح، يرجى إعادة التأكد");
            }
        },
    });
};
