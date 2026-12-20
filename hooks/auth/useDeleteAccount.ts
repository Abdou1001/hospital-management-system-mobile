import {useCallback, useEffect, useRef, useState} from "react";
import {useQuery, useQueryClient} from "@tanstack/react-query";
import {isAxiosError} from "axios";
import {useRouter} from "expo-router";
import {deleteAccount, getDeletionEligibility} from "@/api/auth.api";
import {getIsOnline, useNetworkStore} from "@/store/network.store";
import {clearAccountSession} from "@/services/auth/clearAccountSession";
import {useAuthStore, User} from "@/store/auth.store";
import {toast} from "@/lib/toast";

export function useDeleteAccount(user: User) {
    const client = useQueryClient();
    const router = useRouter();
    const online = useNetworkStore((state) => state.isOnline);
    const [pending, setPending] = useState(false);
    const [uncertain, setUncertain] = useState(false);
    const [message, setMessage] = useState("");
    const busy = useRef(false);
    const isStaff = user.role === "admin" || user.role === "reception" || user.role === "doctor";
    // Only the server can check doctor and reception links, even for role "user".
    const eligibility = useQuery({
        queryKey: ["delete-eligibility", user.user_id, user.role],
        queryFn: getDeletionEligibility,
        enabled: !!user.user_id && !isStaff && online,
        retry: false,
        gcTime: 0,
    });
    const eligible = !!user.user_id && !isStaff && eligibility.isSuccess && eligibility.data === true;

    const finish = useCallback(async (confirmed: boolean) => {
        if (useAuthStore.getState().user?.user_id !== user.user_id) return;
        await clearAccountSession(client);
        if (router.canDismiss()) router.dismissAll();
        router.replace("/(auth)/login");
        if (confirmed) toast.success("تم حذف حسابك بنجاح.");
        else toast.info("انتهت الجلسة. يرجى تسجيل الدخول للتحقق من حالة حسابك.");
    }, [client, router, user.user_id]);

    // A lost response never causes a second DELETE. Only recheck the session.
    const checkSession = useCallback(async () => {
        if (busy.current || !getIsOnline()) return;
        busy.current = true;
        setPending(true);
        try {
            await getDeletionEligibility();
            setUncertain(false);
            setMessage("الجلسة ما زالت نشطة. تحقق من حسابك قبل إعادة المحاولة.");
        } catch (error) {
            if (isAxiosError(error) && error.response?.status === 401) await finish(false);
            else setMessage("تعذر التحقق من الجلسة. أعد التحقق عند توفر الاتصال.");
        } finally {
            busy.current = false;
            setPending(false);
        }
    }, [finish]);

    useEffect(() => {
        if (online && uncertain) void checkSession();
    }, [online, uncertain, checkSession]);

    async function submit(phone: string, password: string) {
        if (busy.current || !getIsOnline() || uncertain || !eligible ||
            useAuthStore.getState().user?.user_id !== user.user_id) return;
        busy.current = true;
        setPending(true);
        setMessage("");
        try {
            await deleteAccount(phone, password);
        } catch (error) {
            const status = isAxiosError(error) ? error.response?.status : undefined;
            if (status === 401) await finish(false);
            else if (status === 400) setMessage("تعذر التحقق من رقم الهاتف وكلمة المرور.");
            else if (status === 403) setMessage("الحذف الذاتي غير متاح لهذا الحساب.");
            else if (status === 429) setMessage("محاولات كثيرة، يرجى المحاولة بعد 15 دقيقة.");
            else {
                setMessage("تعذر تأكيد الحذف. سنراجع حالة الجلسة عند توفر الاتصال.");
                setUncertain(true);
            }
            busy.current = false;
            setPending(false);
            return;
        }
        await finish(true);
    }

    return {eligible, eligibility, submit, online, pending, uncertain, checkSession, message, setMessage};
}
