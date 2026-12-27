import {useCallback, useEffect, useRef, useState} from "react";
import {useQuery, useQueryClient} from "@tanstack/react-query";
import {isAxiosError} from "axios";
import {useRouter} from "expo-router";
import {useIsFocused} from "@react-navigation/native";
import {deleteAccount, getDeletionEligibility} from "@/api/auth.api";
import {getIsOnline, useNetworkStore} from "@/store/network.store";
import {clearAccountSession} from "@/services/auth/clearAccountSession";
import {useAuthStore, User} from "@/store/auth.store";
import {toast} from "@/lib/toast";

function isPatient(user: User | null) {
    // /auth/me omits phone_verified. Only the server can verify it and staff links.
    return !!user?.user_id && user.role === "user" &&
        (user.is_active === undefined || user.is_active === "active");
}

export function useDeleteAccount(user: User) {
    const client = useQueryClient();
    const router = useRouter();
    const focused = useIsFocused();
    const online = useNetworkStore((state) => state.isOnline);
    const [pending, setPending] = useState(false);
    const [uncertain, setUncertain] = useState(false);
    const [message, setMessage] = useState("");
    const busy = useRef(false);
    const queryKey = ["delete-eligibility", user.user_id, user.role] as const;
    const eligibility = useQuery({
        queryKey,
        queryFn: ({signal}) => getDeletionEligibility(signal),
        // Tabs remain mounted. Recheck on returning to Settings and reconnecting.
        enabled: focused && online && isPatient(user) && !uncertain,
        staleTime: 0,
        retry: (count, error) => count < 1 && isAxiosError(error) &&
            (!error.response || error.response.status >= 500),
        gcTime: 0,
    });
    const eligible = isPatient(user) && eligibility.isSuccess && eligibility.data === true;

    const finish = useCallback(async () => {
        if (useAuthStore.getState().user?.user_id !== user.user_id) return;
        await clearAccountSession(client);
        if (router.canDismiss()) router.dismissAll();
        router.replace("/(tabs)");
        toast.success("تم حذف حسابك بنجاح.");
    }, [client, router, user.user_id]);

    // A lost response never causes a second DELETE. Only recheck the session.
    const checkSession = useCallback(async () => {
        if (busy.current || !getIsOnline()) return;
        busy.current = true;
        setPending(true);
        try {
            const allowed = await getDeletionEligibility();
            if (useAuthStore.getState().user?.user_id !== user.user_id) return;
            client.setQueryData(["delete-eligibility", user.user_id, user.role], allowed);
            setUncertain(false);
            setMessage("لم نتلقَّ تأكيد الحذف، وحسابك ما زال موجودًا. أعد إدخال كلمة المرور وأكّد الحذف للمحاولة مجددًا.");
        } catch (error) {
            if (isAxiosError(error) && error.response?.status === 401)
                setMessage("انتهت جلسة الخادم، ولم يتم تسجيل الخروج تلقائيًا. يمكنك تسجيل الخروج يدويًا ثم المحاولة مجددًا.");
            else setMessage("تعذر التحقق من الجلسة. أعد التحقق عند توفر الاتصال.");
        } finally {
            busy.current = false;
            setPending(false);
        }
    }, [client, user.user_id, user.role]);

    useEffect(() => {
        if (online && uncertain) void checkSession();
    }, [online, uncertain, checkSession]);

    async function submit(phone: string, password: string) {
        const current = useAuthStore.getState().user;
        if (busy.current || !getIsOnline() || uncertain || !eligible || !focused ||
            current?.user_id !== user.user_id || !isPatient(current)) return;
        busy.current = true;
        setPending(true);
        setMessage("");
        try {
            await deleteAccount(phone, password);
        } catch (error) {
            const status = isAxiosError(error) ? error.response?.status : undefined;
            if (status === 401)
                setMessage("انتهت جلسة الخادم. لم يُحذف الحساب ولم يتم تسجيل الخروج تلقائيًا. سجّل الخروج يدويًا ثم حاول مجددًا.");
            else if (status === 400) setMessage("تعذر التحقق من رقم الهاتف وكلمة المرور.");
            else if (status === 403) {
                toast.error("تعذر السماح بحذف هذا الحساب. يرجى التواصل مع إدارة المستشفى.");
                client.setQueryData(queryKey, false);
            }
            else if (isAxiosError(error) && error.response?.data?.code === "ACCOUNT_DELETION_UNAVAILABLE")
                setMessage("خدمة حذف الحساب غير متاحة حاليًا. لم يُحذف حسابك. يرجى التواصل مع دعم المستشفى.");
            else if (status === 409)
                setMessage("تعذر إتمام الحذف بسبب ارتباط بيانات بالحساب. يرجى التواصل مع دعم المستشفى.");
            else if (status === 404 || status === 405)
                setMessage("خدمة حذف الحساب غير متاحة على الخادم حاليًا.");
            else if (status === 429) setMessage("محاولات كثيرة، يرجى المحاولة بعد 15 دقيقة.");
            else
                setMessage("تعذر تأكيد الحذف. لم يتم تسجيل الخروج، ويمكنك المحاولة مجددًا.");
            if (!status || status >= 500) setUncertain(true);
            busy.current = false;
            setPending(false);
            return;
        }
        await finish();
    }

    return {eligible, eligibility, submit, online, pending, uncertain, checkSession, message, setMessage};
}
