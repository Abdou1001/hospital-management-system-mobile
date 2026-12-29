import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createAppointment, CreateAppointmentPayload } from "@/api/appointments.api";
import {useSuccessSound} from "@/hooks/shared/useSuccessSound";
import { toast } from "@/lib/toast";

export const useCreateAppointment = () => {
    const queryClient = useQueryClient();
    const playSuccessSound = useSuccessSound();

    return useMutation({
        networkMode: "always",
        retry: false,
        mutationFn: (payload: CreateAppointmentPayload) =>
            createAppointment(payload),

        onSuccess(data) {
            toast.success(
                data?.message || "تم إنشاء الحجز بنجاح"
            );
            playSuccessSound();
            // إعادة جلب قائمة حجوزاتي والمقاعد المتاحة
            queryClient.invalidateQueries({ queryKey: ["my-appointments"] });
            queryClient.invalidateQueries({ queryKey: ["appointments"] });
            queryClient.invalidateQueries({ queryKey: ["appointments", "availability"] });
        },

        onError(error: any) {
            if (error?.isOfflineBlocked) {
                return;
            }

            if (!error?.response || error.response.status >= 500) {
                void queryClient.invalidateQueries({queryKey: ["my-appointments"]});
                toast.info("تعذر تأكيد نتيجة الطلب. تحقق من حجوزاتي قبل إعادة المحاولة.");
                return;
            }

            void queryClient.invalidateQueries({ queryKey: ["appointments", "availability"] });

            const serverErrors = error?.response?.data?.errors;
            const serverMsg = error?.response?.data?.message;

            if (Array.isArray(serverErrors) && serverErrors.length > 0) {
                serverErrors.forEach((err: any) => {
                    toast.error(
                        typeof err === "string"
                            ? err
                            : err.message || err.msg
                    );
                });
            } else if (serverMsg) {
                toast.error(serverMsg);
            } else {
                toast.error("حدث خطأ أثناء إنشاء الحجز، يرجى المحاولة لاحقاً");
            }

        },
    });
};
